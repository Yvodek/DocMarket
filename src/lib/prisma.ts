import pg from "pg";
import { getConnectionString } from "@netlify/database";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { databaseConfig } from "@/lib/database-config";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  pgPool?: pg.Pool;
};

function databaseEnvironment() {
  try {
    return {
      DATABASE_URL: getConnectionString(),
      DATABASE_SSL_CA: undefined,
    };
  } catch {
    // Local development can continue using its existing PostgreSQL instance.
    return {
      DATABASE_URL: process.env.DATABASE_URL,
      DATABASE_SSL_CA: process.env.DATABASE_SSL_CA,
    };
  }
}

const pool =
  globalForPrisma.pgPool ??
  new pg.Pool(databaseConfig(databaseEnvironment()));

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter: new PrismaPg(pool) });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.pgPool = pool;
}
