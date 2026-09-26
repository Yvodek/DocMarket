import {getPlatformGuides} from "@/lib/platform-guides";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { remoteCardSelect } from "@/lib/remote-work";
import type { ProxyGroup } from "@/lib/proxy-config";

export const PROXY_PUBLIC: Prisma.PlatformWhereInput = {
  status: "PUBLISHED", section: { isActive: true },
  AND: [
    { OR: [{ section: { slug: "proxies" } }, { categories: { some: { isDirectory: true, directoryType: "PROXY_TYPE", section: { slug: "proxies" } } } }] },
    { categories: { some: { isDirectory: true, directoryType: "PROXY_TYPE", isActive: true, section: { slug: "proxies", isActive: true } } } },
  ],
};
export const proxyCardSelect = { ...remoteCardSelect, categories: { ...remoteCardSelect.categories, where: { isDirectory: true, directoryType: "PROXY_TYPE", isActive: true, section: { slug: "proxies" } } } } satisfies Prisma.PlatformSelect;
export const getProxySection = cache(() => prisma.section.findFirst({ where: { slug: "proxies", isActive: true } }));
export const getProxyCategories = cache((type?: ProxyGroup) => prisma.guideCategory.findMany({
  where: { isDirectory: true, isActive: true, ...(type ? { directoryType: type } : {}), section: { slug: "proxies", isActive: true } },
  orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
}));
export const getProxyCategory = cache((slug: string, directoryType: string) => prisma.guideCategory.findFirst({
  where: { slug, directoryType, isDirectory: true, isActive: true, section: { slug: "proxies", isActive: true } },
}));
export async function getProxyDirectory(filters: { q?: string; category?: string; country?: string; page?: string }) {
  const clauses: Prisma.PlatformWhereInput[] = [PROXY_PUBLIC];
  const term = filters.q?.trim().slice(0, 150);
  if (term) {
    const like = { contains: term, mode: "insensitive" as const };
    clauses.push({ OR: [{ name: like }, { tagline: like }, { overview: like }, { categories: { some: { isActive: true, section: { slug: "proxies" }, name: like } } }] });
  }
  if (filters.category) clauses.push({ categories: { some: { slug: filters.category, isActive: true, section: { slug: "proxies" } } } });
  if (filters.country) clauses.push({ countries: { has: filters.country } });
  const where = { AND: clauses };
  const total = await prisma.platform.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / 18));
  const page = Math.min(totalPages, Math.max(1, Math.floor(Number(filters.page) || 1)));
  const [platforms, values] = await Promise.all([
    prisma.platform.findMany({ where, select: proxyCardSelect, take: 18, skip: (page - 1) * 18, orderBy: [{ displayOrder: "asc" }, { name: "asc" }] }),
    prisma.platform.findMany({ where: PROXY_PUBLIC, select: { countries: true }, distinct: ["countries"] }),
  ]);
  return { platforms, total, totalPages, page, countries: [...new Set(values.flatMap((v) => v.countries))].sort() };
}
export const getProxyGuides = cache((categoryId?: string) => prisma.guide.findMany({
  where: { status: "PUBLISHED", section: { slug: "proxies", isActive: true }, ...(categoryId ? { OR: [{ categoryId }, { categories: { some: { id: categoryId } } }] } : {}) },
  orderBy: categoryId ? [{ displayOrder: "asc" }, { publishedAt: "desc" }] : [{ publishedAt: "desc" }], take: categoryId ? 12 : 6,
  include: { section: { select: { name: true, slug: true } } },
}));
export const getProxyPlatform = cache(async (slug: string) => {
  const platform = await prisma.platform.findFirst({ where: { AND: [PROXY_PUBLIC, { slug }] }, include: { section: true, categories: { where: { isDirectory: true, directoryType: "PROXY_TYPE", isActive: true, section: { slug: "proxies" } }, orderBy: { displayOrder: "asc" } } } });
  if (!platform) return null;
  const [guides, related] = await Promise.all([
    getPlatformGuides(platform.id),
    prisma.platform.findMany({ where: { AND: [PROXY_PUBLIC, { id: { not: platform.id }, categories: { some: { id: { in: platform.categories.map((c) => c.id) } } } }] }, select: proxyCardSelect, take: 3, orderBy: [{ featured: "desc" }, { displayOrder: "asc" }] }),
  ]);
  return { platform, guides, related };
});

export const getProxyFeatured = cache(() => prisma.platform.findMany({where:{AND:[PROXY_PUBLIC,{featured:true}]},select:proxyCardSelect,take:6,orderBy:[{displayOrder:"asc"},{name:"asc"}]}));
