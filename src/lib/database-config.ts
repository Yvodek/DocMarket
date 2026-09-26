import "server-only";
import type { PoolConfig } from "pg";

export function databaseConfig(env: {
  DATABASE_URL?: string;
  DATABASE_SSL_CA?: string;
} = {
  DATABASE_URL: process.env.DATABASE_URL,
  DATABASE_SSL_CA: process.env.DATABASE_SSL_CA,
}): PoolConfig {
  const config: PoolConfig = {
    connectionString: env.DATABASE_URL,
    max: 3,
    connectionTimeoutMillis: 15_000,
    idleTimeoutMillis: 30_000,
  };
  if (env.DATABASE_SSL_CA && config.connectionString) {
    const url = new URL(config.connectionString);
    // pg's URL SSL settings override its explicit SSL object. Use the supplied
    // trusted CA and enforce verification rather than allowing that override.
    for (const key of ["sslmode", "sslcert", "sslkey", "sslrootcert"]) {
      url.searchParams.delete(key);
    }
    config.connectionString = url.toString();
    config.ssl = {
      ca: env.DATABASE_SSL_CA.replace(/\\n/g, "\n"),
      rejectUnauthorized: true,
    };
  }
  return config;
}
