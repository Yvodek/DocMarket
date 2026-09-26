import {getPlatformGuides} from "@/lib/platform-guides";
import { PROXY_PUBLIC } from "@/lib/proxies";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { MARKETPLACE_PUBLIC } from "@/lib/marketplace";
import { REMOTE_PUBLIC } from "@/lib/remote-work";
import {
  SECTION_CLASS_CATEGORY,
  SECTION_RESOURCE_CATEGORIES,
} from "@/lib/section-layout";

const PUB = { status: "PUBLISHED" as const };

export async function getHomeData() {
  const [sections, trendingGuides, latestGuides, remoteWork, popularClasses] =
    await Promise.all([
      prisma.section.findMany({
        where: { isActive: true, parentId: null },
        orderBy: { displayOrder: "asc" },
        select: {
          slug: true,
          name: true,
          tagline: true,
          _count: {
            select: {
              guides: { where: PUB },
              platforms: { where: PUB },
            },
          },
        },
      }),
      prisma.guide.findMany({
        where: { ...PUB, featured: true },
        orderBy: { publishedAt: "desc" },
        take: 6,
        include: { section: { select: { slug: true, name: true } } },
      }),
      prisma.guide.findMany({
        where: PUB,
        orderBy: { publishedAt: "desc" },
        take: 6,
        include: { section: { select: { slug: true, name: true } } },
      }),
      prisma.platform.findMany({
        where: REMOTE_PUBLIC,
        orderBy: [{ featured: "desc" }, { displayOrder: "asc" }],
        take: 8,
      }),
      prisma.class.findMany({
        where: PUB,
        orderBy: [{ featured: "desc" }, { ratingAvg: "desc" }],
        take: 4,
        include: {
          instructor: { select: { name: true } },
          sessions: {
            where: { isCancelled: false, startsAt: { gte: new Date() } },
            orderBy: { startsAt: "asc" },
            take: 1,
          },
        },
      }),
    ]);

  return { sections, trendingGuides, latestGuides, remoteWork, popularClasses };
}

export type SectionPageData = Awaited<ReturnType<typeof getSectionPageData>>;

export async function getSectionPageData(slug: string) {
  const section = await prisma.section.findFirst({
    where: { slug, isActive: true },
    include: { parent: true, children: { where: { isActive: true }, orderBy: [{ displayOrder: "asc" }, { name: "asc" }] } },
  });
  if (!section) return null;

  const resourceCategories = SECTION_RESOURCE_CATEGORIES[slug] ?? [];
  const classCategory = SECTION_CLASS_CATEGORY[slug];

  const [categories, guides, platforms, relatedResources, classes] =
    await Promise.all([
      prisma.guideCategory.findMany({
        where: { sectionId: section.id, isActive: true, isDirectory: false },
        orderBy: { displayOrder: "asc" },
      }),
      prisma.guide.findMany({
        where: { ...PUB, sectionId: section.id },
        orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
        take: 48,
        include: { category: { select: { name: true, slug: true } } },
      }),
      prisma.platform.findMany({
        where: { ...PUB, sectionId: section.id },
        orderBy: [{ featured: "desc" }, { displayOrder: "asc" }],
      }),
      resourceCategories.length
        ? prisma.resource.findMany({
            where: { ...PUB, category: { in: resourceCategories } },
            orderBy: [{ featured: "desc" }, { displayOrder: "asc" }],
            take: 16,
          })
        : Promise.resolve([]),
      classCategory
        ? prisma.class.findMany({
            where: { ...PUB, category: classCategory },
            orderBy: [{ featured: "desc" }, { ratingAvg: "desc" }],
            take: 3,
            include: {
              instructor: { select: { name: true } },
              sessions: {
                where: { isCancelled: false, startsAt: { gte: new Date() } },
                orderBy: { startsAt: "asc" },
                take: 1,
              },
            },
          })
        : Promise.resolve([]),
    ]);

  return { section, categories, guides, platforms, relatedResources, classes };
}

export async function getGuideBySlug(slug: string) {
  return prisma.guide.findFirst({
    where: { slug, status: "PUBLISHED", section: {isActive:true,OR:[{parentId:null},{parent:{isActive:true}}]} },
    include: {
      section: { include: { parent: true } },
      category: true,
      guideType: true,
      platform: { select: { id: true, slug: true, name: true, sectionId: true, status:true, section:{select:{slug:true,isActive:true}} } },
      tags: true,
      platforms: { where: { OR: [{ status: "PUBLISHED", section: { slug: { notIn: ["remote-work", "marketplace", "proxies"] }, isActive: true } }, REMOTE_PUBLIC, MARKETPLACE_PUBLIC, PROXY_PUBLIC] }, select: { id:true, name: true, slug: true, section: { select: { slug: true } }, categories: { where: { isDirectory: true, isActive: true, section: { isActive: true } }, select: { section: { select: { slug: true } } } } } },
      categories: { where: { isActive: true }, select: { name: true, slug: true, isDirectory: true, directoryType: true, section: { select: { slug: true } } } },
      relatedTo: {
        where: PUB,
        select: { slug: true, title: true, shortDescription: true },
        take: 4,
      },
    },
  });
}

export async function getPublishedGuides(filters: {
  q?: string;
  platform?:string; guideType?:string;
  section?: string;
  difficulty?: string;
  paid?: string;
  sort?: string;
  page?: number;
}) {
  const pageSize = 12;
  const page = Math.max(1, filters.page ?? 1);
  const where: Prisma.GuideWhereInput = { status: "PUBLISHED", section:{isActive:true,OR:[{parentId:null},{parent:{isActive:true}}]} };
  if(filters.platform)where.AND=[{OR:[{platformId:filters.platform},{platforms:{some:{id:filters.platform}}}]}];
  if(filters.guideType)where.guideTypeId=filters.guideType;
  if (filters.section) where.section = { OR: [{ slug: filters.section }, { parent: { slug: filters.section } }] };
  if (filters.difficulty)
    where.difficulty = filters.difficulty as Prisma.GuideWhereInput["difficulty"];
  if (filters.paid === "free") where.isPaid = false;
  if (filters.paid === "paid") where.isPaid = true;
  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: "insensitive" } },
      { shortDescription: { contains: filters.q, mode: "insensitive" } },
      { keywords: { contains: filters.q, mode: "insensitive" } },
      { tags: { some: { name: { contains: filters.q, mode: "insensitive" } } } },
    ];
  }
  const orderBy: Prisma.GuideOrderByWithRelationInput =
    filters.sort === "popular"
      ? { viewCount: "desc" }
      : filters.sort === "oldest"
        ? { publishedAt: "asc" }
        : { publishedAt: "desc" };

  const [guides, total] = await Promise.all([
    prisma.guide.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { section: { select: { name: true, slug: true } } },
    }),
    prisma.guide.count({ where }),
  ]);
  return {
    guides,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getPlatformBySlug(sectionSlug: string, slug: string) {
  const platform = await prisma.platform.findFirst({
    where: { slug, status: "PUBLISHED", section: { slug: sectionSlug } },
    include: { section: true },
  });
  if (!platform) return null;
  const [guides, payoutResources, payoutGuide] = await Promise.all([
    getPlatformGuides(platform.id),
    prisma.resource.findMany({
      where: { ...PUB, category: { in: ["PAYMENT_PROCESSOR", "BANK"] } },
      orderBy: [{ featured: "desc" }, { displayOrder: "asc" }],
      take: 6,
    }),
    prisma.guide.findFirst({
      where: { ...PUB, category: { slug: "remote-payouts" }, platformId: null },
      select: { slug: true, title: true },
    }),
  ]);
  return { platform, guides, payoutResources, payoutGuide };
}

export async function getPublishedClasses(filters: {
  category?: string;
  level?: string;
  page?: number;
}) {
  const pageSize = 12;
  const page = Math.max(1, filters.page ?? 1);
  const where: Prisma.ClassWhereInput = { status: "PUBLISHED" };
  if (filters.category) where.category = filters.category;
  if (filters.level)
    where.level = filters.level as Prisma.ClassWhereInput["level"];

  const [classes, total] = await Promise.all([
    prisma.class.findMany({
      where,
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        instructor: { select: { name: true } },
        sessions: {
          where: { isCancelled: false, startsAt: { gte: new Date() } },
          orderBy: { startsAt: "asc" },
          take: 1,
        },
      },
    }),
    prisma.class.count({ where }),
  ]);
  return {
    classes,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getClassBySlug(slug: string) {
  return prisma.class.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      instructor: true,
      sessions: {
        where: { isCancelled: false, startsAt: { gte: new Date() } },
        orderBy: { startsAt: "asc" },
      },
    },
  });
}

export async function getResources(filters: {
  category?: string;
  country?: string;
  q?: string;
  page?: number;
}) {
  const pageSize = 20;
  const page = Math.max(1, filters.page ?? 1);
  const where: Prisma.ResourceWhereInput = { status: "PUBLISHED" };
  if (filters.category) where.category = filters.category;
  if (filters.country) where.country = filters.country;
  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q, mode: "insensitive" } },
      { description: { contains: filters.q, mode: "insensitive" } },
    ];
  }
  const [resources, total, categories] = await Promise.all([
    prisma.resource.findMany({
      where,
      orderBy: [{ featured: "desc" }, { displayOrder: "asc" }, { name: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.resource.count({ where }),
    prisma.resource.findMany({
      where: { status: "PUBLISHED" },
      distinct: ["category"],
      select: { category: true },
    }),
  ]);
  return {
    resources,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    categories: categories.map((c) => c.category),
  };
}

export { globalSearch } from "@/lib/search";
