import "dotenv/config";
import { FAFSA_ADDITIONAL_CATEGORIES } from "../prisma/fafsa-categories.js";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

// Add only the requested taxonomy; do not re-seed classes, admins or content.
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  const section = await prisma.section.findUniqueOrThrow({ where: { slug: "fafsa" } });
  const last = await prisma.guideCategory.aggregate({
    where: { sectionId: section.id },
    _max: { displayOrder: true },
  });
  for (const [index, definition] of FAFSA_ADDITIONAL_CATEGORIES.entries()) {
    const category = await prisma.guideCategory.upsert({
    where: { slug: definition.slug },
    update: {},
    create: {
      ...definition,
      sectionId: section.id,
      displayOrder: (last._max.displayOrder ?? 0) + index + 1,
      isActive: true,
    },
  });
  console.log(`FAFSA category ready: ${category.name}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
