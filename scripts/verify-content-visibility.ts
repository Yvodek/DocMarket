import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
const slug = `cms-check-${randomUUID()}`;
let sectionId: string | undefined;

async function page(path: string) {
  return fetch(`http://localhost:3000${path}`, { redirect: "manual" });
}

try {
  const section = await prisma.section.create({ data: {
    slug, name: "CMS verification category", heroSearchHints: [],
    isActive: true, showInMegaMenu: true,
  } });
  sectionId = section.id;
  const category = await prisma.guideCategory.create({ data: {
    slug: `${slug}-topic`, name: "CMS verification subcategory", sectionId,
  } });
  let response = await page(`/${slug}`);
  assert.equal(response.status, 200);
  assert.ok((await response.text()).includes("CMS verification subcategory"));
  assert.ok((await (await page("/")).text()).includes(`/${slug}`));

  await prisma.guideCategory.update({ where: { id: category.id }, data: { name: "CMS renamed subcategory" } });
  assert.ok((await (await page(`/${slug}`)).text()).includes("CMS renamed subcategory"));
  await prisma.guideCategory.update({ where: { id: category.id }, data: { isActive: false } });
  assert.ok(!(await (await page(`/${slug}`)).text()).includes("CMS renamed subcategory"));

  await prisma.section.update({ where: { id: sectionId }, data: { isActive: false } });
  response = await page(`/${slug}`);
  const body = await response.text();
  // Next.js may send a streamed 200 with its not-found boundary.
  assert.ok(response.status === 404 || body.includes("NEXT_HTTP_ERROR_FALLBACK;404"));
  assert.ok(!(await (await page("/")).text()).includes(`/${slug}`));
  response = await page("/admin/sections/new");
  assert.equal(response.status, 307);
  assert.ok(response.headers.get("location")?.includes("/admin/login"));
  console.log("PASS: database changes appear on the next public request; hidden taxonomy is removed; admin creation requires login.");
} finally {
  // Only remove this run's explicitly created, uniquely identified fixtures.
  if (sectionId) {
    await prisma.guideCategory.deleteMany({ where: { sectionId, slug: `${slug}-topic` } });
    await prisma.section.delete({ where: { id: sectionId, slug } });
  }
  await prisma.$disconnect();
  await pool.end();
}
