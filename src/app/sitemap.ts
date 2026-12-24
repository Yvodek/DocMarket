import { PROXY_PUBLIC } from "@/lib/proxies";
import { proxyTopicPath } from "@/lib/proxy-config";
import { MARKETPLACE_PUBLIC } from "@/lib/marketplace";
import { marketplaceCategoryPath } from "@/lib/marketplace-config";
import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/config/site";
import { REMOTE_PUBLIC } from "@/lib/remote-work";
import { exams as yvoExams, examPath } from "@/lib/yvoexams/catalogue";
import { getGuide, isIndexable } from "@/lib/yvoexams/guides";
import { banks, practicePath } from "@/lib/yvoexams/learning";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [sections, guides, platforms, classes, remoteCategories, sharedRemotePlatforms, marketplaceCategories, marketplacePlatforms, proxyTopics, proxyProviders] = await Promise.all([
    prisma.section.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    }),
    prisma.guide.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true, contentUpdatedAt: true },
    }),
    prisma.platform.findMany({
      where: { OR: [{ status: "PUBLISHED", section: { slug: { notIn: ["remote-work", "marketplace", "proxies"] }, isActive: true } }, { AND: [REMOTE_PUBLIC, { section: { slug: "remote-work" } }] }] },
      select: { slug: true, updatedAt: true, section: { select: { slug: true } } },
    }),
    prisma.class.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    }),
    prisma.guideCategory.findMany({ where: { isDirectory: true, isActive: true, section: { slug: "remote-work", isActive: true } }, select: { slug: true, updatedAt: true } }),
    prisma.platform.findMany({ where: { AND: [REMOTE_PUBLIC, { section: { slug: { not: "remote-work" } } }] }, select: { slug: true, updatedAt: true } }),
    prisma.guideCategory.findMany({ where: { isDirectory: true, isActive: true, section: { slug: "marketplace", isActive: true } }, select: { slug: true, directoryType: true, updatedAt: true } }),
    prisma.platform.findMany({ where: MARKETPLACE_PUBLIC, select: { slug: true, updatedAt: true } }),
    prisma.guideCategory.findMany({where:{isDirectory:true,isActive:true,section:{slug:"proxies",isActive:true}},select:{slug:true,directoryType:true,updatedAt:true}}),
    prisma.platform.findMany({where:PROXY_PUBLIC,select:{slug:true,updatedAt:true}}),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/guides`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/classes`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/resources`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/exams`, changeFrequency: "weekly", priority: 0.8 },
    // Exam pages join the sitemap only once their facts have been reviewed.
    ...yvoExams.filter(isIndexable).map((e) => ({
      url: `${SITE_URL}${examPath(e)}`,
      lastModified: new Date(getGuide(e)!.lastReviewed!),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    // Practice pages join once every question in the bank is expert-reviewed.
    ...Object.values(banks).filter((b) => b.questions.every((q) => q.review === "expert-reviewed")).map((b) => ({
      url: `${SITE_URL}${practicePath(b.examSlug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  return [
    ...staticRoutes,
    ...proxyTopics.map(c=>({url:`${SITE_URL}${proxyTopicPath(c)}`,lastModified:c.updatedAt})),
    ...proxyProviders.map(p=>({url:`${SITE_URL}/proxies/${p.slug}`,lastModified:p.updatedAt})),
    ...marketplaceCategories.map((c) => ({ url: `${SITE_URL}${marketplaceCategoryPath(c)}`, lastModified: c.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...marketplacePlatforms.map((p) => ({ url: `${SITE_URL}/marketplace/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...sharedRemotePlatforms.map((p) => ({ url: `${SITE_URL}/remote-work/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...remoteCategories.map((c) => ({ url: `${SITE_URL}/remote-work/categories/${c.slug}`, lastModified: c.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 })),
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
