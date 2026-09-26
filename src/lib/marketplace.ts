import {getPlatformGuides} from "@/lib/platform-guides";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { remoteCardSelect } from "@/lib/remote-work";
import type { MarketplaceType } from "@/lib/marketplace-config";

export const MARKETPLACE_PUBLIC: Prisma.PlatformWhereInput = {
  status: "PUBLISHED", section: { isActive: true },
  AND: [
    { OR: [{ section: { slug: "marketplace" } }, { categories: { some: { isDirectory: true, directoryType: "PLATFORM", section: { slug: "marketplace" } } } }] },
    { categories: { some: { isDirectory: true, directoryType: "PLATFORM", isActive: true, section: { slug: "marketplace", isActive: true } } } },
  ],
};
export const marketplaceCardSelect = { ...remoteCardSelect, categories: { ...remoteCardSelect.categories, where: { isDirectory: true, directoryType: "PLATFORM", isActive: true, section: { slug: "marketplace" } } } } satisfies Prisma.PlatformSelect;
export const getMarketplaceSection = cache(() => prisma.section.findFirst({ where: { slug: "marketplace", isActive: true } }));
export const getMarketplaceCategories = cache((type?: MarketplaceType) => prisma.guideCategory.findMany({
  where: { isDirectory: true, isActive: true, ...(type ? { directoryType: type } : {}), section: { slug: "marketplace", isActive: true } },
  orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
}));
export const getMarketplaceCategory = cache((slug: string, directoryType: string) => prisma.guideCategory.findFirst({
  where: { slug, directoryType, isDirectory: true, isActive: true, section: { slug: "marketplace", isActive: true } },
}));
export async function getMarketplaceDirectory(filters: { q?: string; category?: string; country?: string; page?: string }) {
  const clauses: Prisma.PlatformWhereInput[] = [MARKETPLACE_PUBLIC];
  const term = filters.q?.trim().slice(0, 150);
  if (term) {
    const like = { contains: term, mode: "insensitive" as const };
    clauses.push({ OR: [{ name: like }, { tagline: like }, { overview: like }, { categories: { some: { isActive: true, section: { slug: "marketplace" }, name: like } } }] });
  }
  if (filters.category) clauses.push({ categories: { some: { slug: filters.category, isActive: true, section: { slug: "marketplace" } } } });
  if (filters.country) clauses.push({ countries: { has: filters.country } });
  const where = { AND: clauses };
  const total = await prisma.platform.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / 18));
  const page = Math.min(totalPages, Math.max(1, Math.floor(Number(filters.page) || 1)));
  const [platforms, values] = await Promise.all([
    prisma.platform.findMany({ where, select: marketplaceCardSelect, take: 18, skip: (page - 1) * 18, orderBy: [{ displayOrder: "asc" }, { name: "asc" }] }),
    prisma.platform.findMany({ where: MARKETPLACE_PUBLIC, select: { countries: true }, distinct: ["countries"] }),
  ]);
  return { platforms, total, totalPages, page, countries: [...new Set(values.flatMap((v) => v.countries))].sort() };
}
export const getMarketplaceGuides = cache((categoryId?: string) => prisma.guide.findMany({
  where: { status: "PUBLISHED", section: { slug: "marketplace", isActive: true }, ...(categoryId ? { OR: [{ categoryId }, { categories: { some: { id: categoryId } } }] } : {}) },
  orderBy: categoryId ? [{ displayOrder: "asc" }, { publishedAt: "desc" }] : [{ publishedAt: "desc" }], take: categoryId ? 12 : 6,
  include: { section: { select: { name: true, slug: true } } },
}));
export const getMarketplacePlatform = cache(async (slug: string) => {
  const platform = await prisma.platform.findFirst({ where: { AND: [MARKETPLACE_PUBLIC, { slug }] }, include: { section: true, categories: { where: { isDirectory: true, directoryType: "PLATFORM", isActive: true, section: { slug: "marketplace" } }, orderBy: { displayOrder: "asc" } } } });
  if (!platform) return null;
  const [guides, related] = await Promise.all([
    getPlatformGuides(platform.id),
    prisma.platform.findMany({ where: { AND: [MARKETPLACE_PUBLIC, { id: { not: platform.id }, categories: { some: { id: { in: platform.categories.map((c) => c.id) } } } }] }, select: marketplaceCardSelect, take: 3, orderBy: [{ featured: "desc" }, { displayOrder: "asc" }] }),
  ]);
  return { platform, guides, related };
});
