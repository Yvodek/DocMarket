import assert from "node:assert/strict";
import test from "node:test";
import { databaseConfig } from "../src/lib/database-config";
import { S3StorageDriver } from "../src/lib/storage/s3";

test("a supplied CA enforces verification even with conflicting URL SSL options", () => {
  const result = databaseConfig({
    DATABASE_URL: "postgresql://user:pass@db.example:6543/postgres?sslmode=no-verify&sslrootcert=other&pgbouncer=true",
    DATABASE_SSL_CA: "first\\nsecond",
  });
  assert.deepEqual(result.ssl, { ca: "first\nsecond", rejectUnauthorized: true });
  assert.equal(new URL(result.connectionString!).searchParams.has("sslmode"), false);
  assert.equal(new URL(result.connectionString!).searchParams.get("pgbouncer"), "true");
});

test("local database connections do not acquire cloud SSL settings", () => {
  const result = databaseConfig({ DATABASE_URL: "postgresql://localhost/docmarket" });
  assert.equal(result.ssl, undefined);
});

function driver(send: () => Promise<unknown>) {
  const previous = process.env.S3_BUCKET;
  process.env.S3_BUCKET = "test";
  const storage = new S3StorageDriver();
  if (previous === undefined) delete process.env.S3_BUCKET;
  else process.env.S3_BUCKET = previous;
  Object.assign(storage, { clientPromise: Promise.resolve({
    mod: { GetObjectCommand: class {}, HeadObjectCommand: class {} },
    client: { send },
  }) });
  return storage;
}

test("S3 downloads convert SDK bodies to web streams for Next.js and getBuffer", async () => {
  const storage = driver(async () => ({
    Body: { transformToWebStream: () => new ReadableStream({
      start(controller) { controller.enqueue(new TextEncoder().encode("file contents")); controller.close(); },
    }) },
    ContentLength: 13,
  }));
  assert.equal((await storage.getBuffer("public/test.txt")).toString(), "file contents");
});

test("S3 existence checks distinguish missing objects from access failures", async () => {
  assert.equal(await driver(async () => { throw { $metadata: { httpStatusCode: 404 } }; }).exists("missing"), false);
  await assert.rejects(driver(async () => { throw new Error("Access denied"); }).exists("private"), /Access denied/);
});
