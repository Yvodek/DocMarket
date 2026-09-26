import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Globe2, BriefcaseBusiness, Search, Compass } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Pagination } from "@/components/ui/pagination";
import { GuideCard } from "@/components/site/cards";
import { getRemoteCategories, getRemoteDirectory, getRemoteFacets, getRemoteHighlights, getRemoteCategoryGuides, type RemoteCard, type RemoteFilters, type getRemoteCategory } from "@/lib/remote-work";
import { AVAILABILITY, readLanding } from "@/lib/remote-work-config";
import { renderMarkdown } from "@/lib/markdown";
import type { Section } from "@/generated/prisma/client";

export function RemotePlatformCard({ platform: p, basePath = "/remote-work" }: { platform: RemoteCard; basePath?: string }) {
  const proxy = basePath === "/proxies";
  return <Link href={`${basePath}/${p.slug}`} className="group flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-primary">
    <div className="flex items-start justify-between gap-3"><span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary-soft text-lg font-semibold text-primary">{p.logoUrl ? <Image src={p.logoUrl} alt="" width={48} height={48} unoptimized={!p.logoUrl.startsWith('/api/media/')} className="h-full w-full object-contain" /> : p.name.slice(0, 2).toUpperCase()}</span><span className="rounded-full border border-border px-2.5 py-1 text-[11px] text-ink-muted">{AVAILABILITY[p.availabilityStatus as keyof typeof AVAILABILITY] || "Check official availability"}</span></div>
    <div><p className="mb-1 text-xs text-primary">{p.categories[0]?.name || p.workType || "Remote work"}</p><h3 className="text-lg font-semibold text-ink group-hover:text-primary">{p.name}</h3><p className="mt-2 line-clamp-2 text-sm text-ink-muted">{p.tagline || (proxy ? "Explore provider details and setup guidance." : "Explore the platform profile, related guides and application information.")}</p></div>
    <div className="mt-auto flex flex-col gap-2 border-t border-border pt-3 text-xs text-ink-muted"><span className="flex items-start gap-2"><BriefcaseBusiness className="h-3.5 w-3.5 shrink-0" />{p.workType || (proxy ? "See provider details" : "See platform details")}</span><span className="flex items-start gap-2"><Globe2 className="h-3.5 w-3.5 shrink-0" />{p.countries.length ? p.countries.join(", ") : p.geoAvailability || (proxy ? "Locations: check official source" : "Country eligibility: check official source")}</span></div>
    <span className="flex items-center justify-between text-sm font-medium text-primary">{proxy ? "Explore provider" : "Explore platform"} <ArrowRight className="h-4 w-4" /></span>
  </Link>;
}

export function RemoteCardGrid({ platforms, basePath = "/remote-work" }: { platforms: RemoteCard[]; basePath?: string }) {
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{platforms.map((p) => <RemotePlatformCard key={p.id} platform={p} basePath={basePath} />)}</div>;
}

export async function RemoteDirectory({ section, filters, category }: { section: Section; filters: RemoteFilters; category?: NonNullable<Awaited<ReturnType<typeof getRemoteCategory>>> }) {
  const [categories, results, facets, highlights] = await Promise.all([getRemoteCategories(), getRemoteDirectory(filters), getRemoteFacets(), getRemoteHighlights()]);
  const landing = readLanding(section.directorySettings);
  const categoryGuides = category ? await getRemoteCategoryGuides(category.id) : highlights.guides;
  const path = category ? `/remote-work/categories/${category.slug}` : "/remote-work";
  const filtered = Object.entries(filters).some(([key, value]) => key !== "category" && !!value);
  const fieldClass = "h-11 w-full min-w-0 rounded-lg border border-border-strong bg-background px-3 text-sm text-ink focus:border-primary focus:outline-none";
  return <Container className="space-y-10 py-8 sm:py-12">
    <Breadcrumbs items={[{ label: "Home", href: "/" }, ...(category ? [{ label: section.name, href: "/remote-work" }, { label: category.name }] : [{ label: section.name }])]} />
    <header className="grid items-center gap-8 border-b border-border pb-10 lg:grid-cols-[1fr_auto]">
      <div className="max-w-3xl"><p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary"><Compass className="h-4 w-4" />{section.name} directory</p><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{category?.name || landing.heroTitle}</h1><p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted">{category?.shortDescription || (category ? "Explore platforms and guides in this category." : landing.description)}</p></div>
      <div className="flex gap-8 lg:border-l lg:border-border lg:pl-8"><div><p className="text-3xl font-semibold text-primary">{categories.length}</p><p className="mt-1 text-xs text-ink-muted">Work categories</p></div><div><p className="text-3xl font-semibold text-primary">{results.total}</p><p className="mt-1 text-xs text-ink-muted">{filtered ? "Matching platforms" : "Platforms to explore"}</p></div></div>
    </header>
    {category?.bannerImageUrl && <Image src={category.bannerImageUrl} alt={`${category.name} banner`} width={1200} height={320} unoptimized={!category.bannerImageUrl.startsWith('/api/media/')} className="max-h-64 w-full rounded-xl object-cover" />}
    {category?.description && <div className="prose-guide max-w-3xl text-sm" dangerouslySetInnerHTML={{ __html: renderMarkdown(category.description) }} />}
    {!category && <section><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-semibold">Browse by category</h2><span className="text-xs text-ink-subtle">Choose your direction</span></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{categories.map((c) => <Link key={c.id} href={`/remote-work/categories/${c.slug}`} className="flex items-center gap-3 rounded-lg border border-border bg-surface p-4 hover:border-primary/50">{c.imageUrl ? <Image src={c.imageUrl} alt="" width={40} height={40} unoptimized={!c.imageUrl.startsWith('/api/media/')} className="h-10 w-10 rounded-md object-cover" /> : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">{c.iconKey ? <span aria-hidden="true" className="max-w-full truncate px-1 text-sm">{c.iconKey}</span> : <BriefcaseBusiness className="h-5 w-5" />}</span>}<span className="min-w-0"><span className="block text-sm font-semibold">{c.name}{c.featured && <span className="ml-2 text-xs text-primary">Featured</span>}</span><span className="mt-1 block text-xs text-ink-subtle">{c._count.platforms} platforms{c.shortDescription ? ` · ${c.shortDescription}` : ""}</span></span></Link>)}</div></section>}
    <section id="platforms" className="scroll-mt-24 space-y-5"><div><h2 className="text-xl font-semibold">Find your next platform</h2><p className="mt-1 text-sm text-ink-muted">Search names, categories or skills. Filter details reflect information entered by our editors.</p></div>
      <form action={path} className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-5">
        <div className="relative"><Search className="absolute left-3 top-3 h-5 w-5 text-ink-subtle" /><input name="q" aria-label="Search remote-work platforms" defaultValue={filters.q} maxLength={150} placeholder="Search platforms, work types, countries or keywords…" className={`${fieldClass} pl-10`} /></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ...(!category ? [{ name: "category", label: "Category", options: categories.map((c) => [c.slug, c.name]) }] : []),
            { name: "workType", label: "Work type", options: facets.workTypes.map((v) => [v, v]) },
            { name: "country", label: "Country / region", options: facets.countries.map((v) => [v, v]) },
            { name: "payment", label: "Payment method", options: facets.payments.map((v) => [v, v]) },
            { name: "availability", label: "Availability", options: Object.entries(AVAILABILITY) },
            { name: "sort", label: "Sort by", options: [["", "Editor order"], ["popular", "Popular"]] },
          ].map((field) => <label key={field.name} className="flex flex-col gap-1.5 text-xs text-ink-muted">{field.label}<select name={field.name} defaultValue={filters[field.name as keyof RemoteFilters] || ""} className={fieldClass}>{field.name !== "sort" && <option value="">All {field.label.toLowerCase()}</option>}{field.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>)}
        </div><div className="flex items-center gap-4"><button className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-black hover:bg-primary-hover">Search platforms</button><Link href={path} className="text-sm text-ink-muted hover:underline">Clear filters</Link></div>
      </form>
      <p className="text-sm text-ink-muted">{results.total} platform{results.total === 1 ? "" : "s"} found</p>
      {results.platforms.length ? <RemoteCardGrid platforms={results.platforms} /> : <div className="rounded-xl border border-dashed border-border p-10 text-center"><h3 className="font-semibold">No platforms match yet</h3><p className="mt-2 text-sm text-ink-muted">Try fewer filters, or check back as more profiles are reviewed and published.</p><Link href={path} className="mt-3 inline-block text-sm text-primary">Reset search</Link></div>}
      <Pagination basePath={path} searchParams={{ ...filters, category: category ? undefined : filters.category }} page={results.page} totalPages={results.totalPages} />
    </section>
    {!category && !filtered && <>
      {highlights.featured.length > 0 && <section className="space-y-4"><h2 className="text-xl font-semibold">{landing.featuredTitle}</h2><RemoteCardGrid platforms={highlights.featured} /></section>}
      {highlights.popular.length > 0 && <section className="space-y-4"><h2 className="text-xl font-semibold">{landing.popularTitle}</h2><RemoteCardGrid platforms={highlights.popular} /></section>}
      {facets.workTypes.length > 0 && <section><h2 className="mb-4 text-xl font-semibold">Browse by work type</h2><div className="flex flex-wrap gap-2">{facets.workTypes.map((workType) => <Link key={workType} href={`/remote-work?workType=${encodeURIComponent(workType)}`} className="rounded-full border border-border-strong px-4 py-2 text-sm hover:border-primary">{workType}</Link>)}</div></section>}
    </>}
    {categoryGuides.length > 0 && <section className="space-y-4"><h2 className="text-xl font-semibold">{category ? "Related guides" : landing.guidesTitle}</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{categoryGuides.map((g) => <GuideCard key={g.id} guide={g} />)}</div></section>}
    <section className="rounded-xl border border-primary/25 bg-primary-soft p-6 sm:p-8"><h2 className="text-2xl font-semibold">{landing.ctaTitle}</h2><p className="mt-2 max-w-2xl text-sm text-ink-muted">{landing.ctaDescription}</p><Link href={landing.ctaHref} className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-black">{landing.ctaLabel}<ArrowRight className="h-4 w-4" /></Link></section>
    <p className="max-w-3xl text-xs leading-relaxed text-ink-subtle">Listings provide educational information, not a job offer or a guarantee of acceptance or income. Confirm current eligibility, availability and payment terms with the official provider. Academic support covers tutoring, editing and research assistance; assessment preparation teaches skills and practice.</p>
  </Container>;
}
