import "server-only";
import { LocalStorageDriver } from "@/lib/storage/local";
import { S3StorageDriver } from "@/lib/storage/s3";
import type { StorageDriver } from "@/lib/storage/types";

const globalForStorage = globalThis as unknown as {
  storageDriver?: StorageDriver;
};

function createDriver(): StorageDriver {
  const kind = process.env.STORAGE_DRIVER?.trim().toLowerCase() || "local";
  switch (kind) {
    case "s3":
      return new S3StorageDriver();
    case "local":
      return new LocalStorageDriver();
    default:
      throw new Error(
        `Unknown STORAGE_DRIVER "${kind}". Use "local" or "s3".`
      );
  }
}

export function getStorage(): StorageDriver {
  if (!globalForStorage.storageDriver) {
    globalForStorage.storageDriver = createDriver();
  }
  return globalForStorage.storageDriver;
}

export type {
  StorageDriver,
  StorageObjectInfo,
  PutOptions,
} from "@/lib/storage/types";
export { StorageKeys, safeFileName } from "@/lib/storage/keys";
