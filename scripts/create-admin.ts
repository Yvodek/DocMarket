import "dotenv/config";
import { parseArgs } from "node:util";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { hashPassword, passwordProblem } from "../src/lib/auth/password.js";
import { ADMIN_ROLES, ROLE_LABELS } from "../src/lib/auth/roles.js";

// Bootstrap or update an admin account without touching the database by
// hand. Usage:
//
//   npm run admin:create -- --email you@example.com --password "Secret123!" --name "Owner"
//
// With no flags it falls back to ADMIN_BOOTSTRAP_EMAIL / _PASSWORD / _NAME
// from .env. An existing account with the same email has its password,
// name and role updated (and is re-activated).

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  const { values } = parseArgs({
    options: {
      email: { type: "string" },
      password: { type: "string" },
      name: { type: "string" },
      role: { type: "string" },
    },
  });

  const email = (values.email ?? process.env.ADMIN_BOOTSTRAP_EMAIL ?? "")
    .trim()
    .toLowerCase();
  const password = values.password ?? process.env.ADMIN_BOOTSTRAP_PASSWORD ?? "";
  const name =
    values.name ?? process.env.ADMIN_BOOTSTRAP_NAME ?? "Store Owner";
  const role = (values.role ?? "SUPER_ADMIN").toUpperCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error(
      "Provide a valid --email (or set ADMIN_BOOTSTRAP_EMAIL in .env)."
    );
  }
  if (!password) {
    throw new Error(
      "Provide --password (or set ADMIN_BOOTSTRAP_PASSWORD in .env)."
    );
  }
  const weak = passwordProblem(password);
  if (weak) throw new Error(`Password rejected: ${weak}`);
  if (!(ADMIN_ROLES as readonly string[]).includes(role)) {
    throw new Error(
      `Unknown --role "${role}". Options: ${ADMIN_ROLES.join(", ")}`
    );
  }

  const passwordHash = await hashPassword(password);

  const admin = await prisma.admin.upsert({
    where: { email },
    update: { passwordHash, name, role, isActive: true },
    create: { email, passwordHash, name, role, isActive: true },
  });

  console.log(
    `✓ Admin ready: ${admin.email} (${ROLE_LABELS[role as keyof typeof ROLE_LABELS] ?? role})`
  );
}

main()
  .catch((err) => {
    console.error(`✗ ${err instanceof Error ? err.message : err}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
