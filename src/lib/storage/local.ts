import { createReadStream } from "node:fs";
import { access, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import type {
  PutOptions,
  StorageDriver,
  StorageObjectInfo,
} from "@/lib/storage/types";

// Development / single-server storage driver. Files are written under a
// folder OUTSIDE `public/` (default `<project>/.storage`) so a private
// document is never reachable by guessing a URL - the only way to read
// one back is through this driver, behind an access check.
export class LocalStorageDriver implements StorageDriver {
  readonly name = "local";
  private readonly baseDir: string;
  private readonly publicBaseUrl: string;

  constructor() {
    const configured = process.env.STORAGE_DIR?.trim() || ".storage";
    this.baseDir = path.isAbsolute(configured)
      ? configured
      : path.join(/* turbopackIgnore: true */ process.cwd(), configured);
    this.publicBaseUrl = (
      process.env.STORAGE_PUBLIC_BASE_URL?.trim() || "/api/media"
    ).replace(/\/$/, "");
  }

  private resolve(key: string): string {
    const normalized = path
      .normalize(key)
      .replace(/^([/\\])+/, "")
      .replace(/\\/g, "/");
    const full = path.join(this.baseDir, normalized);
    const rel = path.relative(this.baseDir, full);
    if (rel.startsWith("..") || path.isAbsolute(rel)) {
      throw new Error(`Invalid storage key: ${key}`);
    }
    return full;
  }

  async put(
    key: string,
    body: Buffer | Uint8Array,
    _opts?: PutOptions
  ): Promise<void> {
    const full = this.resolve(key);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, body);
  }

  async get(
    key: string
  ): Promise<{ stream: ReadableStream<Uint8Array>; info: StorageObjectInfo }> {
    const full = this.resolve(key);
    const s = await stat(full);
    const nodeStream = createReadStream(full);
    const stream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;
    return {
      stream,
      info: { key, size: s.size, lastModified: s.mtime },
    };
  }

  async getBuffer(key: string): Promise<Buffer> {
    return readFile(this.resolve(key));
  }

  async exists(key: string): Promise<boolean> {
    try {
      await access(this.resolve(key));
      return true;
    } catch {
      return false;
    }
  }

  async delete(key: string): Promise<void> {
    await rm(this.resolve(key), { force: true });
  }

  async signedUrl(): Promise<string | null> {
    // No direct URLs on local disk - callers stream through a route.
    return null;
  }

  publicUrl(key: string): string | null {
    if (!key.startsWith("public/")) return null;
    return `${this.publicBaseUrl}/${key}`;
  }
}
