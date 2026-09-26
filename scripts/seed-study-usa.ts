import "dotenv/config";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { seedStudyUSA } from "../prisma/study-usa-seed.js";
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
try { await seedStudyUSA(prisma); }
finally { await prisma.$disconnect(); await pool.end(); }
