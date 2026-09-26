import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { REMOTE_PUBLIC } from "@/lib/remote-work";
import { MARKETPLACE_PUBLIC } from "@/lib/marketplace";
import { PROXY_PUBLIC } from "@/lib/proxies";
import { SELLER_FIELDS, NICHE_FIELDS, marketplaceCategoryPath } from "@/lib/marketplace-config";
import { PROXY_FIELDS, proxyTopicPath } from "@/lib/proxy-config";

export const SEARCH_TYPES = { all: "Everything", platforms: "Products & services", guides: "Guides", categories: "Topics & niches", classes: "Classes", resources: "Resources", sections: "Sections" } as const;
export type SearchType = keyof typeof SEARCH_TYPES;
export function normalizeSearch(value: string) { return value.trim().replace(/\s+/g, " ").slice(0, 150); }
const PAGE_SIZE = 8;
const ACTIVE_SECTION: Prisma.SectionWhereInput = { isActive: true, OR: [{ parentId: null }, { parent: { isActive: true } }] };
const PUBLIC_PLATFORM: Prisma.PlatformWhereInput = { AND: [{ section: ACTIVE_SECTION }, { OR: [
  { status: "PUBLISHED", section: { slug: { notIn: ["remote-work", "marketplace", "proxies"] }, isActive: true } }, REMOTE_PUBLIC, MARKETPLACE_PUBLIC, PROXY_PUBLIC,
] }] };
const PUBLIC_GUIDE: Prisma.GuideWhereInput = { status: "PUBLISHED", section: ACTIVE_SECTION };
const ACTIVE_CATEGORY: Prisma.GuideCategoryWhereInput = { isActive: true, section: ACTIVE_SECTION };

export function searchCategoryPath(c: { slug: string; directoryType: string; isDirectory: boolean; section: { slug: string } | null }) {
  if (c.isDirectory && c.section?.slug === "marketplace") return marketplaceCategoryPath(c);
  if (c.isDirectory && c.section?.slug === "proxies") return proxyTopicPath(c);
  if (c.isDirectory && c.section?.slug === "remote-work") return `/remote-work/categories/${c.slug}`;
  return c.section ? `/${c.section.slug}#${c.slug}` : "/guides";
}

// Exact names come first across all pages, then a stable title/id ordering.
// Counts and pagination replace the old silent per-content-type cutoffs.
async function group<T>(count: (exact: boolean | null) => Promise<number>, fetch: (exact: boolean, skip: number, take: number) => Promise<T[]>, requestedPage: number, enabled: boolean) {
  const [total, exactTotal] = await Promise.all([count(null), enabled ? count(true) : Promise.resolve(0)]);
  const skip = (requestedPage - 1) * PAGE_SIZE;
  const exactTake = Math.max(0, Math.min(PAGE_SIZE, exactTotal - skip));
  const [exact, rest] = enabled && skip < total ? await Promise.all([
    exactTake ? fetch(true, skip, exactTake) : Promise.resolve([] as T[]),
    PAGE_SIZE > exactTake ? fetch(false, Math.max(0, skip - exactTotal), PAGE_SIZE - exactTake) : Promise.resolve([] as T[]),
  ]) : [[], []];
  return { items: [...exact, ...rest], total, totalPages: Math.ceil(total / PAGE_SIZE) };
}

export async function globalSearch(query: string, options: { type?: string; page?: number } = {}) {
  const term = normalizeSearch(query);
  const type: SearchType = options.type && Object.hasOwn(SEARCH_TYPES, options.type) ? options.type as SearchType : "all";
  const page = Number.isFinite(options.page) ? Math.max(1, Math.min(1000000, Math.floor(options.page!))) : 1;
  const enabled = (key: SearchType) => type === "all" || type === key;
  const tokens = [...new Set(term.split(" ").filter(Boolean))].slice(0, 12);
  // Treat SQL wildcard characters literally. All values remain Prisma parameters.
  const escaped = (value: string) => value.replace(/[\\%_]/g, "\\$&");
  const like = (value: string) => ({ contains: escaped(value), mode: "insensitive" as const });
  const equals = { equals: term, mode: "insensitive" as const };
  // PostgreSQL array/FAQ text matching complements Prisma's scalar filters.
  // Only public-content fields are read; publication/visibility is enforced again below.
  const auxiliary = tokens.length ? await prisma.$queryRaw<{ kind: string; id: string; word: string }[]>(Prisma.sql`
    SELECT 'platform' AS kind, p.id, w.word FROM platforms p
    CROSS JOIN unnest(ARRAY[${Prisma.join(tokens.map(escaped))}]::text[]) AS w(word)
    WHERE p.status = 'PUBLISHED' AND concat_ws(' ', array_to_string(p.countries, ' '), array_to_string(p."paymentMethods", ' '), p.faq::text) ILIKE '%' || w.word || '%'
    UNION ALL
    SELECT 'guide' AS kind, g.id, w.word FROM guides g
    CROSS JOIN unnest(ARRAY[${Prisma.join(tokens.map(escaped))}]::text[]) AS w(word)
    WHERE g.status = 'PUBLISHED' AND g.faq::text ILIKE '%' || w.word || '%'
  `) : [];
  const auxiliaryIds = (kind: string, word: string) => auxiliary.filter(row => row.kind === kind && row.word === escaped(word)).map(row => row.id);
  const platformText = (word: string): Prisma.PlatformWhereInput => ({ OR: [
    { id: { in: auxiliaryIds("platform", word) } },
    ...["name", "tagline", "overview", "workType", "requirements", "geoAvailability", "skillsNeeded", "earningInfo", "eligibility", "equipment", "applicationProcess", "assessmentInformation", "projectTypes", "withdrawalInformation", "verificationRequirements", "commonIssues", "tips", "seoTitle", "seoDescription"].map(key => ({ [key]: like(word) })),
    ...Object.keys(SELLER_FIELDS).map(key => ({ marketplaceDetails: { path: [key], string_contains: escaped(word), mode: "insensitive" as const } })),
    ...Object.keys(PROXY_FIELDS).map(key => ({ proxyDetails: { path: [key], string_contains: escaped(word), mode: "insensitive" as const } })),
    { categories: { some: { AND: [ACTIVE_CATEGORY, { OR: [{ name: like(word) }, { description: like(word) }] }] } } },
  ] });
  const pBase: Prisma.PlatformWhereInput = { AND: [PUBLIC_PLATFORM, ...tokens.map(platformText)], ...(term ? {} : { id: "" }) };
  const gBase: Prisma.GuideWhereInput = { AND: [PUBLIC_GUIDE, ...tokens.map(word => ({ OR: [
    { id: { in: auxiliaryIds("guide", word) } },
    { title: like(word) }, { shortDescription: like(word) }, { content: like(word) }, { preparationTips:like(word) }, {guideType:{name:like(word)}}, { keywords: like(word) }, { seoTitle: like(word) }, { seoDescription: like(word) },
    { tags: { some: { name: like(word) } } },
    { platform: { AND: [PUBLIC_PLATFORM, { name: like(word) }] } },
    { platforms: { some: { AND: [PUBLIC_PLATFORM, { name: like(word) }] } } },
    { category: { AND: [ACTIVE_CATEGORY, { name: like(word) }] } },
    { categories: { some: { AND: [ACTIVE_CATEGORY, { name: like(word) }] } } },
  ] })), ...(term ? [] : [{ id: "" }])] };
  const cBase: Prisma.GuideCategoryWhereInput = { AND: [ACTIVE_CATEGORY, ...tokens.map(word => ({ OR: [
    { name: like(word) }, { description: like(word) }, { shortDescription: like(word) }, { seoTitle: like(word) }, { seoDescription: like(word) },
    ...[...new Set([...Object.keys(NICHE_FIELDS), ...Object.keys(PROXY_FIELDS)])].map(key => ({ details: { path: [key], string_contains: escaped(word), mode: "insensitive" as const } })),
  ] })), ...(term ? [] : [{ id: "" }])] };
  const classBase: Prisma.ClassWhereInput = { status: "PUBLISHED", AND: tokens.map(word => ({ OR: ["title", "description", "whatYouLearn", "requirements", "seoTitle", "seoDescription"].map(key => ({ [key]: like(word) })) })), ...(term ? {} : { id: "" }) };
  const rBase: Prisma.ResourceWhereInput = { status: "PUBLISHED", AND: tokens.map(word => ({ OR: ["name", "description", "country", "region", "availability", "requirements", "verificationRequirements", "fees", "processingTime", "currencies", "seoTitle", "seoDescription"].map(key => ({ [key]: like(word) })) })), ...(term ? {} : { id: "" }) };
  const sBase: Prisma.SectionWhereInput = { AND: [ACTIVE_SECTION, ...tokens.map(word => ({ OR: [{ name: like(word) }, { tagline: like(word) }, { description: like(word) }] })), ...(term ? [] : [{ id: "" }])] };
  const named = <W,>(base: W, exact: boolean | null, field = "name") => exact === null ? base : { AND: [base, exact ? { [field]: equals } : { NOT: { [field]: equals } }] };
  const [platforms, guides, categories, classes, resources, sections] = await Promise.all([
    group(e => prisma.platform.count({ where: named(pBase, e) }), (e, skip, take) => prisma.platform.findMany({ where: named(pBase, e), skip, take, orderBy: [{ name: "asc" }, { id: "asc" }], include: { section: { select: { slug: true, name: true } }, categories: { where: ACTIVE_CATEGORY, include: { section: { select: { slug: true } } } } } }), page, enabled("platforms")),
    group(e => prisma.guide.count({ where: named(gBase, e, "title") }), (e, skip, take) => prisma.guide.findMany({ where: named(gBase, e, "title"), skip, take, orderBy: [{featured:"desc"}, { title: "asc" }, { id: "asc" }], include: { section: { select: { slug: true, name: true } } } }), page, enabled("guides")),
    group(e => prisma.guideCategory.count({ where: named(cBase, e) }), (e, skip, take) => prisma.guideCategory.findMany({ where: named(cBase, e), skip, take, orderBy: [{ name: "asc" }, { id: "asc" }], include: { section: { select: { slug: true, name: true } } } }), page, enabled("categories")),
    group(e => prisma.class.count({ where: named(classBase, e, "title") }), (e, skip, take) => prisma.class.findMany({ where: named(classBase, e, "title"), skip, take, orderBy: [{ title: "asc" }, { id: "asc" }], include: { instructor: { select: { name: true } } } }), page, enabled("classes")),
    group(e => prisma.resource.count({ where: named(rBase, e) }), (e, skip, take) => prisma.resource.findMany({ where: named(rBase, e), skip, take, orderBy: [{ name: "asc" }, { id: "asc" }] }), page, enabled("resources")),
    group(e => prisma.section.count({ where: named(sBase, e) }), (e, skip, take) => prisma.section.findMany({ where: named(sBase, e), skip, take, orderBy: [{ name: "asc" }, { id: "asc" }] }), page, enabled("sections")),
  ]);
  const groups = { platforms, guides, categories, classes, resources, sections };
  const selected = Object.entries(groups).filter(([key]) => type === "all" || key === type).map(([, value]) => value);
  return { ...groups, term, type, page, total: selected.reduce((sum, g) => sum + g.total, 0), totalPages: Math.max(1, ...selected.map(g => g.totalPages)) };
}
