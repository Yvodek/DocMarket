import "dotenv/config";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
const url = new URL(process.env.DATABASE_URL!);
const ca = process.env.DATABASE_SSL_CA?.replace(/\\n/g, "\n");
if (ca) url.searchParams.delete("sslmode");
const pool = new pg.Pool({ connectionString: url.toString(), ...(ca ? { ssl: { ca, rejectUnauthorized: true } } : {}) });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
try {
  const type = await prisma.guideType.findUnique({ where: { slug: "assessment-guide" } });
  for (const slug of ["handshake", "outlier", "prolific"]) {
    const platform = await prisma.platform.findUnique({ where: { slug } });
    if (!platform) { console.log(`Platform missing: ${slug}`); continue; }
    const titles = slug === "prolific" ? ["Waitlist Help"] : "ABCDEFG".split("").map(letter => `Project ${letter} Assessment Guide`);
    for (const [i, title] of titles.entries()) {
      const itemSlug = `${slug}-${title.toLowerCase().replaceAll(" ", "-")}`;
      const category = await prisma.guideCategory.upsert({ where: { slug: itemSlug }, update: {}, create: { slug: itemSlug, name: title, sectionId: platform.sectionId, displayOrder: i, description: slug === "prolific" ? "Official waitlist information and support. Removal is not guaranteed." : "Original practice and assessment preparation resources." } });
      await prisma.guide.upsert({ where: { slug: itemSlug }, update: {}, create: { title, slug: itemSlug, sectionId: platform.sectionId, categoryId: category.id, platformId: platform.id, guideTypeId: slug === "prolific" ? null : type?.id, displayOrder: i, status: "DRAFT", shortDescription: slug === "prolific" ? "Understand the waitlist and find official support." : "Preview this assessment preparation guide.", content: slug === "prolific" ? "Add reviewed guidance explaining the official waitlist process and support options. Do not promise removal or bypass eligibility requirements." : "Add a public preview describing the skills covered, practice topics and requirements. Upload the complete original preparation PDF below. Do not include leaked assessments or answer keys." } });
    }
    console.log(`Editable draft sections prepared: ${slug} (${titles.length})`);
  }
} finally { await prisma.$disconnect(); await pool.end(); }
