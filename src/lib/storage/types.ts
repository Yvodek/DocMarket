// Storage abstraction. The rest of the app never touches a filesystem
// path or an S3 client directly - it goes through a StorageDriver. This
// keeps "where the files live" a deployment decision (a local folder in
// development, an S3-compatible bucket in production) instead of a code
// change (spec sections 1, 7, 47).
//
// Keys are always of the form `private/...` or `public/...`. Nothing in
// `private/` is ever served without an access check; `public/` holds
// cover images and other marketing media that are safe to cache on a CDN.

export type StorageVisibility = "private" | "public";

export type PutOptions = {
  contentType?: string;
  cacheControl?: string;
};

export type StorageObjectInfo = {
  key: string;
  size: number;
  contentType?: string;
  lastModified?: Date;
};

export interface StorageDriver {
  readonly name: string;

  /** Write (or overwrite) an object. */
  put(key: string, body: Buffer | Uint8Array, opts?: PutOptions): Promise<void>;

  /** Stream an object for download/view. Throws if the key does not exist. */
  get(
    key: string
  ): Promise<{ stream: ReadableStream<Uint8Array>; info: StorageObjectInfo }>;

  /** Read a whole object into memory. Use only for small files. */
  getBuffer(key: string): Promise<Buffer>;

  exists(key: string): Promise<boolean>;

  delete(key: string): Promise<void>;

  /**
   * A short-lived URL the browser can fetch directly, when the driver
   * supports it (S3 presigned GET). The local driver returns `null`, and
   * callers fall back to streaming the file through a token-checked route
   * handler - which is the same security guarantee, just proxied.
   */
  signedUrl(key: string, expiresInSeconds: number): Promise<string | null>;

  /** Absolute public URL for a `public/` key, when the driver serves one. */
  publicUrl(key: string): string | null;
}
