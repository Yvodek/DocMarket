import {getPlatformGuides} from "@/lib/platform-guides";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export const REMOTE_PUBLIC: Prisma.PlatformWhereInput = {
  status: "PUBLISHED", section: { isActive: true },
  AND: [
    { OR: [{ section: { slug: "remote-work" } }, { categories: { some: { isDirectory: true, section: { slug: "remote-work" } } } }] },
    { OR: [{ categories: { none: { isDirectory: true } } }, { categories: { some: { isDirectory: true, isActive: true, section: { slug: "remote-work", isActive: true } } } }] },
  ],
};
export const remoteCardSelect = {
  id: true, slug: true, name: true, tagline: true, logoUrl: true,
  workType: true, countries: true, geoAvailability: true, availabilityStatus: true, featured: true,
  categories: { where: { isDirectory: true, isActive: true }, select: { name: true, slug: true }, orderBy: { displayOrder: "asc" as const } },
} satisfies Prisma.PlatformSelect;
export type RemoteCard = Prisma.PlatformGetPayload<{ select: typeof remoteCardSelect }>;
export type RemoteFilters = { q?: string; category?: string; workType?: string; country?: string; payment?: string; availability?: string; page?: string; sort?: string };

export const getRemoteSection = cache(() => prisma.section.findFirst({ where: { slug: "remote-work", isActive: true } }));
export const getRemoteCategories = cache(() => prisma.guideCategory.findMany({
  where: { isDirectory: true, isActive: true, section: { slug: "remote-work", isActive: true } },
  orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  include: { _count: { select: { platforms: { where: REMOTE_PUBLIC } } } },
}));
export const getRemoteCategory = cache((slug: string) => prisma.guideCategory.findFirst({
  where: { slug, isDirectory: true, isActive: true, section: { slug: "remote-work", isActive: true } },
}));

export async function getRemoteDirectory(filters: RemoteFilters) {
  const clauses: Prisma.PlatformWhereInput[] = [REMOTE_PUBLIC];
  if (filters.category) clauses.push({ categories: { some: { slug: filters.category, isDirectory: true, isActive: true } } });
  const term = filters.q?.trim().slice(0, 150);
  if (term) {
    const like = { contains: term, mode: "insensitive" as const };
    clauses.push({ OR: [{ name: like }, { tagline: like }, { overview: like }, { workType: like }, { geoAvailability: like }, { countries: { has: term } }, { categories: { some: { isActive: true, OR: [{ name: like }, { description: like }] } } }] });
  }
  if (filters.workType) clauses.push({ workType: filters.workType });
  if (filters.country) clauses.push({ countries: { has: filters.country } });
  if (filters.payment) clauses.push({ paymentMethods: { has: filters.payment } });
  if (filters.availability) clauses.push({ availabilityStatus: filters.availability });
  const where = { AND: clauses };
  const total = await prisma.platform.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / 18));
  const page = Math.min(totalPages, Math.max(1, Math.floor(Number(filters.page) || 1)));
  const platforms = await prisma.platform.findMany({
    where, select: remoteCardSelect, take: 18, skip: (page - 1) * 18,
    orderBy: filters.sort === "popular" ? [{ viewCount: "desc" }, { name: "asc" }] : [{ displayOrder: "asc" }, { name: "asc" }],
  });
  return { platforms, total, page, totalPages };
}

export const getRemoteFacets = cache(async () => {
  // Fetch only small facet columns, never every profile body or guide.
  const values = await prisma.platform.findMany({ where: REMOTE_PUBLIC, select: { countries: true, paymentMethods: true, workType: true }, distinct: ["countries", "paymentMethods", "workType"] });
  const unique = (items: string[]) => [...new Set(items)].sort();
  return { countries: unique(values.flatMap((v) => v.countries)), payments: unique(values.flatMap((v) => v.paymentMethods)), workTypes: unique(values.flatMap((v) => v.workType ? [v.workType] : [])) };
});

export const getRemoteHighlights = cache(async () => {
  const [featured, popular, guides] = await Promise.all([
    prisma.platform.findMany({ where: { AND: [REMOTE_PUBLIC, { featured: true }] }, select: remoteCardSelect, orderBy: { displayOrder: "asc" }, take: 3 }),
    prisma.platform.findMany({ where: REMOTE_PUBLIC, select: remoteCardSelect, orderBy: [{ viewCount: "desc" }, { displayOrder: "asc" }], take: 3 }),
    prisma.guide.findMany({ where: { status: "PUBLISHED", section: { slug: "remote-work", isActive: true } }, orderBy: { publishedAt: "desc" }, take: 3, include: { section: { select: { name: true, slug: true } } } }),
  ]);
  return { featured, popular, guides };
});

export async function getRemoteCategoryGuides(categoryId: string) {
  return prisma.guide.findMany({ where: { status: "PUBLISHED", section: { isActive: true }, OR: [{ categoryId }, { categories: { some: { id: categoryId } } }, { platform: { categories: { some: { id: categoryId, isActive: true } } } }, { platforms: { some: { categories: { some: { id: categoryId, isActive: true } } } } }] }, take: 6, orderBy: { publishedAt: "desc" }, include: { section: { select: { name: true, slug: true } } } });
}

export const getRemotePlatform = cache(async (slug: string) => {
  const platform = await prisma.platform.findFirst({
    where: { AND: [REMOTE_PUBLIC, { slug }] },
    include: { section: true, categories: { where: { isDirectory: true, isActive: true }, orderBy: { displayOrder: "asc" } } },
  });
  if (!platform) return null;
  const [guides, related] = await Promise.all([
    getPlatformGuides(platform.id),
    prisma.platform.findMany({ where: { AND: [REMOTE_PUBLIC, { id: { not: platform.id }, categories: { some: { id: { in: platform.categories.map((c) => c.id) } } } }] }, select: remoteCardSelect, take: 3, orderBy: [{ featured: "desc" }, { displayOrder: "asc" }] }),
  ]);
  return { platform, guides, related };
});
