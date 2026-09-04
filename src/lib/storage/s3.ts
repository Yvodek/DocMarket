import type {
  PutOptions,
  StorageDriver,
  StorageObjectInfo,
} from "@/lib/storage/types";

// S3-compatible driver (AWS S3, Cloudflare R2, MinIO, Supabase Storage's
// S3 endpoint). It is loaded lazily so the `@aws-sdk/client-s3` /
// `@aws-sdk/s3-request-presigner` packages are only required when
// STORAGE_DRIVER=s3. To switch DocMarket to cloud storage in production:
//
//   1. npm i @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
//   2. set STORAGE_DRIVER=s3 and the S3_* env vars
//
// No other application code changes - every call site already goes
// through the StorageDriver interface.

type S3Module = typeof import("@aws-sdk/client-s3");

function env(name: string): string {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`${name} is not set (required for STORAGE_DRIVER=s3).`);
  return v;
}

export class S3StorageDriver implements StorageDriver {
  readonly name = "s3";
  private clientPromise: Promise<{ mod: S3Module; client: unknown }> | null =
    null;
  private readonly bucket: string;
  private readonly publicBase: string;

  constructor() {
    this.bucket = env("S3_BUCKET");
    this.publicBase = (process.env.S3_PUBLIC_BASE_URL?.trim() || "").replace(
      /\/$/,
      ""
    );
  }

  private async getClient() {
    if (!this.clientPromise) {
      this.clientPromise = (async () => {
        let mod: S3Module;
        try {
          const pkg = "@aws-sdk/client-s3";
          mod = (await import(
            /* webpackIgnore: true */ /* turbopackIgnore: true */ pkg
          )) as S3Module;
        } catch {
          throw new Error(
            "STORAGE_DRIVER=s3 needs the AWS SDK. Run: npm i @aws-sdk/client-s3 @aws-sdk/s3-request-presigner"
          );
        }
        const client = new mod.S3Client({
          region: process.env.S3_REGION?.trim() || "auto",
          endpoint: process.env.S3_ENDPOINT?.trim() || undefined,
          forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
          credentials: {
            accessKeyId: env("S3_ACCESS_KEY_ID"),
            secretAccessKey: env("S3_SECRET_ACCESS_KEY"),
          },
        });
        return { mod, client };
      })();
    }
    return this.clientPromise;
  }

  async put(
    key: string,
    body: Buffer | Uint8Array,
    opts?: PutOptions
  ): Promise<void> {
    const { mod, client } = await this.getClient();
    await (client as InstanceType<S3Module["S3Client"]>).send(
      new mod.PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: opts?.contentType,
        CacheControl: opts?.cacheControl,
      })
    );
  }

  async get(
    key: string
  ): Promise<{ stream: ReadableStream<Uint8Array>; info: StorageObjectInfo }> {
    const { mod, client } = await this.getClient();
    const res = await (client as InstanceType<S3Module["S3Client"]>).send(
      new mod.GetObjectCommand({ Bucket: this.bucket, Key: key })
    );
    const body = res.Body as unknown as ReadableStream<Uint8Array>;
    return {
      stream: body,
      info: {
        key,
        size: Number(res.ContentLength ?? 0),
        contentType: res.ContentType,
        lastModified: res.LastModified,
      },
    };
  }

  async getBuffer(key: string): Promise<Buffer> {
    const { stream } = await this.get(key);
    const chunks: Uint8Array[] = [];
    const reader = stream.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) chunks.push(value);
    }
    return Buffer.concat(chunks);
  }

  async exists(key: string): Promise<boolean> {
    const { mod, client } = await this.getClient();
    try {
      await (client as InstanceType<S3Module["S3Client"]>).send(
        new mod.HeadObjectCommand({ Bucket: this.bucket, Key: key })
      );
      return true;
    } catch {
      return false;
    }
  }

  async delete(key: string): Promise<void> {
    const { mod, client } = await this.getClient();
    await (client as InstanceType<S3Module["S3Client"]>).send(
      new mod.DeleteObjectCommand({ Bucket: this.bucket, Key: key })
    );
  }

  async signedUrl(key: string, expiresInSeconds: number): Promise<string | null> {
    const { mod, client } = await this.getClient();
    try {
      const pkg = "@aws-sdk/s3-request-presigner";
      const presigner = await import(
        /* webpackIgnore: true */ /* turbopackIgnore: true */ pkg
      );
      return await presigner.getSignedUrl(
        client as InstanceType<S3Module["S3Client"]>,
        new mod.GetObjectCommand({ Bucket: this.bucket, Key: key }),
        { expiresIn: expiresInSeconds }
      );
    } catch {
      return null;
    }
  }

  publicUrl(key: string): string | null {
    if (!key.startsWith("public/")) return null;
    if (!this.publicBase) return null;
    return `${this.publicBase}/${key}`;
  }
}
