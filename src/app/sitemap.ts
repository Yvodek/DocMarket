import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/config/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [sections, guides, platforms, classes] = await Promise.all([
    prisma.section.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    }),
    prisma.guide.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true, contentUpdatedAt: true },
    }),
    prisma.platform.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true, section: { select: { slug: true } } },
    }),
    prisma.class.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/guides`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/classes`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/resources`, changeFrequency: "weekly", priority: 0.7 },
  ];

  return [
    ...staticRoutes,
    ...sections.map((s) => ({
      url: `${SITE_URL}/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...guides.map((g) => ({
      url: `${SITE_URL}/guides/${g.slug}`,
      lastModified: g.contentUpdatedAt ?? g.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...platforms.map((p) => ({
      url: `${SITE_URL}/${p.section.slug}/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...classes.map((c) => ({
      url: `${SITE_URL}/classes/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
