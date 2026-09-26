import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Store, Boxes, Megaphone, Search } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Pagination } from "@/components/ui/pagination";
import { GuideCard } from "@/components/site/cards";
import { RemoteCardGrid } from "@/components/site/remote-directory";
import { getMarketplaceSection, getMarketplaceCategories, getMarketplaceDirectory, getMarketplaceGuides, MARKETPLACE_PUBLIC, marketplaceCardSelect } from "@/lib/marketplace";
import { MARKETPLACE_TYPES, NICHE_FIELDS, marketplaceCategoryPath, readMarketplaceLanding, readDetails, type MarketplaceType } from "@/lib/marketplace-config";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { renderMarkdown } from "@/lib/markdown";
import type { GuideCategory } from "@/generated/prisma/client";

export function MarketplaceTopicCards({ items }: { items: GuideCategory[] }) {
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{items.map((c) => <Link key={c.id} href={marketplaceCategoryPath(c)} className="group flex items-start gap-4 rounded-xl border border-border bg-surface p-5 hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-primary">
    {c.imageUrl ? <Image src={c.imageUrl} alt="" width={48} height={48} unoptimized={!c.imageUrl.startsWith("/api/media/")} className="h-12 w-12 shrink-0 rounded-lg object-cover" /> : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">{c.iconKey ? <span aria-hidden="true" className="max-w-full truncate px-1 text-sm">{c.iconKey}</span> : c.directoryType === "NICHE" ? <Boxes className="h-5 w-5" /> : c.directoryType === "ADVERTISING" ? <Megaphone className="h-5 w-5" /> : <Store className="h-5 w-5" />}</span>}
    <span className="min-w-0"><span className="block font-semibold group-hover:text-primary">{c.name}</span>{c.featured && <span className="mt-1 block text-xs text-primary">Featured</span>}<span className="mt-2 block text-sm text-ink-muted">{c.shortDescription}</span></span>
  </Link>)}</div>;
}

type Filters = { q?: string; category?: string; country?: string; page?: string };
export async function MarketplaceDirectory({ filters = {}, category }: { filters?: Filters; category?: GuideCategory }) {
  const section = await getMarketplaceSection();
  if (!section) notFound();
  const [allCategories, result, guides, featured] = await Promise.all([
    getMarketplaceCategories(), getMarketplaceDirectory({ ...filters, ...(category ? { category: category.slug } : {}) }), getMarketplaceGuides(category?.id),
    category ? Promise.resolve([]) : prisma.platform.findMany({ where: { AND: [MARKETPLACE_PUBLIC, { featured: true }] }, select: marketplaceCardSelect, take: 6, orderBy: { displayOrder: "asc" } }),
  ]);
  const copy = readMarketplaceLanding(section.directorySettings);
  const categories = allCategories.filter((c) => c.directoryType === "PLATFORM");
  const path = category ? marketplaceCategoryPath(category) : "/marketplace";
  const field = "h-11 min-w-0 w-full rounded-lg border border-border-strong bg-background px-3 text-sm";
  return <Container className="space-y-10 py-8 sm:py-12">
    <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Marketplace", href: category ? "/marketplace" : undefined }, ...(category ? [{ label: category.name }] : [])]} />
    <header className="space-y-4 border-b border-border pb-8"><p className="text-xs font-semibold uppercase tracking-wide text-primary">Marketplace knowledge hub</p><h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">{category?.name || copy.heroTitle}</h1><p className="max-w-3xl text-ink-muted">{category?.shortDescription || copy.description}</p>
      {!category && <nav className="flex flex-wrap gap-2 pt-2" aria-label="Marketplace learning paths">{[[copy.nichesTitle, "/marketplace/niches"], [copy.researchTitle, "/marketplace/research"], [copy.adsTitle, "/marketplace/advertising"]].map(([label, href]) => <Link key={href} href={href} className="rounded-full border border-primary/30 bg-primary-soft px-4 py-2 text-sm text-primary">{label} <span aria-hidden="true">→</span></Link>)}</nav>}
      {category?.description && <div className="prose-guide max-w-3xl break-words text-sm" dangerouslySetInnerHTML={{ __html: renderMarkdown(category.description) }} />}
    </header>
    {!category && <section className="space-y-4"><h2 className="text-xl font-semibold">{copy.categoriesTitle}</h2><MarketplaceTopicCards items={categories} /></section>}
    <section className="space-y-5" id="marketplaces"><h2 className="text-xl font-semibold">{category ? "Marketplaces in this category" : copy.popularTitle}</h2>
      <form action={path} className="grid gap-3 rounded-xl border border-border bg-surface p-5 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]">
        <label className="space-y-2 text-xs text-ink-muted">Search marketplaces<input className={field} name="q" defaultValue={filters.q} placeholder="Search names, categories or keywords" /></label>
        {!category && <label className="space-y-2 text-xs text-ink-muted">Category<select className={field} name="category" defaultValue={filters.category || ""}><option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</select></label>}
        <label className="space-y-2 text-xs text-ink-muted">Country / region<select className={field} name="country" defaultValue={filters.country || ""}><option value="">All countries</option>{result.countries.map((country) => <option key={country}>{country}</option>)}</select></label>
        <button className="mt-auto flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-black"><Search className="h-4 w-4" />Search</button>
        {(filters.q || filters.category || filters.country) && <Link href={path} className="text-xs text-primary">Clear filters</Link>}
      </form>
      <p className="text-sm text-ink-subtle">{result.total} published marketplaces</p>
      {result.platforms.length ? <RemoteCardGrid platforms={result.platforms} basePath="/marketplace" /> : <div className="rounded-xl border border-dashed border-border p-8"><h3 className="font-semibold">No marketplaces match yet</h3><p className="mt-2 text-sm text-ink-muted">Try another search. New profiles appear after editorial review and publication.</p></div>}
      <Pagination basePath={path} page={result.page} totalPages={result.totalPages} searchParams={filters} />
    </section>
    {!category && <>{featured.length > 0 && <section className="space-y-4"><h2 className="text-xl font-semibold">{copy.featuredTitle}</h2><RemoteCardGrid platforms={featured} basePath="/marketplace" /></section>}
      {([['NICHE', copy.nichesTitle, '/marketplace/niches'], ['RESEARCH', copy.researchTitle, '/marketplace/research'], ['ADVERTISING', copy.adsTitle, '/marketplace/advertising']] as const).map(([type, title, href]) => <section key={type} className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">{title}</h2><Link href={href} className="flex items-center gap-2 text-sm text-primary">Explore all <ArrowRight className="h-4 w-4" /></Link></div><MarketplaceTopicCards items={allCategories.filter((c) => c.directoryType === type).sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 6)} /></section>)}
    </>}
    {guides.length > 0 && <section className="space-y-4"><h2 className="text-xl font-semibold">{copy.guidesTitle}</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{guides.map((g) => <GuideCard key={g.id} guide={g} />)}</div></section>}
    {!category && <section className="rounded-xl border border-primary/20 bg-primary-soft p-6 sm:p-8"><h2 className="text-xl font-semibold">{copy.ctaTitle}</h2><p className="mt-2 text-sm text-ink-muted">{copy.ctaDescription}</p><Link href={copy.ctaHref} className="mt-4 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-semibold text-black">{copy.ctaLabel}</Link></section>}
  </Container>;
}

export async function MarketplaceArea({ type, page = "1" }: { type: MarketplaceType; page?: string }) {
  if (!await getMarketplaceSection()) notFound();
  const items = await getMarketplaceCategories(type);
  const totalPages = Math.max(1, Math.ceil(items.length / 18));
  const current = Math.min(totalPages, Math.max(1, Math.floor(Number(page) || 1)));
  const path = marketplaceCategoryPath({ slug: "", directoryType: type }).replace(/\/$/, "");
  return <Container className="space-y-7 py-10"><Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Marketplace", href: "/marketplace" }, { label: MARKETPLACE_TYPES[type] }]} /><h1 className="text-3xl font-semibold">{MARKETPLACE_TYPES[type]}</h1>{type === "NICHE" && <p className="max-w-3xl text-ink-muted">Explore product ideas and research the customer, competition and costs. These are research starting points, not forecasts or guarantees of profitability.</p>}<MarketplaceTopicCards items={items.slice((current - 1) * 18, current * 18)} />{!items.length && <p className="text-ink-muted">Resources are being prepared.</p>}<Pagination basePath={path} page={current} totalPages={totalPages} searchParams={{}} /></Container>;
}

export async function MarketplaceTopic({ category }: { category: GuideCategory }) {
  const guides = await getMarketplaceGuides(category.id);
  const details = readDetails(category.details);
  return <Container className="max-w-4xl space-y-8 py-10"><Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Marketplace", href: "/marketplace" }, { label: category.name }]} />
    {category.bannerImageUrl && <Image src={category.bannerImageUrl} alt={category.name} width={1200} height={320} unoptimized={!category.bannerImageUrl.startsWith("/api/media/")} className="max-h-64 w-full rounded-xl object-cover" />}
    <header className="space-y-3"><p className="text-xs uppercase tracking-wide text-primary">{MARKETPLACE_TYPES[category.directoryType as MarketplaceType]}</p><h1 className="text-3xl font-semibold">{category.name}</h1><p className="text-ink-muted">{category.shortDescription}</p></header>
    {category.description && <div className="prose-guide break-words" dangerouslySetInnerHTML={{ __html: renderMarkdown(category.description) }} />}
    {category.directoryType === "NICHE" && <><div className="grid gap-4 sm:grid-cols-2">{Object.entries(NICHE_FIELDS).map(([key, label]) => <section key={key} className="min-w-0 space-y-2 rounded-xl border border-border bg-surface p-5"><h2 className="font-semibold">{label}</h2><div className="prose-guide break-words text-sm text-ink-muted" dangerouslySetInnerHTML={{ __html: renderMarkdown(details[key] || "Not yet researched. Validate for your target market before investing.") }} /></section>)}</div><p className="text-sm text-ink-subtle">Demand, margins and costs vary by product, market and execution. No sales or profitability are guaranteed.</p></>}
    <section className="space-y-4"><h2 className="text-xl font-semibold">Guides & learning resources</h2>{guides.length ? <div className="grid gap-4 sm:grid-cols-2">{guides.map((g) => <GuideCard key={g.id} guide={g} />)}</div> : <p className="text-sm text-ink-muted">Guides will appear here after publication.</p>}</section>
  </Container>;
}
