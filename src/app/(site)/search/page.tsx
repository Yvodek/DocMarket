import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { after } from "next/server";
import { globalSearch, normalizeSearch, SEARCH_TYPES, searchCategoryPath } from "@/lib/search";
import { directoryPlatformPath } from "@/lib/directory-platform-path";
import { trackEvent } from "@/lib/analytics-track";
import { renderMarkdown } from "@/lib/markdown";
import { Container } from "@/components/ui/container";
import { SearchBar } from "@/components/layout/search-bar";
import { Pagination } from "@/components/ui/pagination";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };
function one(v: string | string[] | undefined) { return Array.isArray(v) ? v[0] : v; }
function excerpt(content: string | null, term: string) {
  if (!content) return null;
  const plain = content.replace(/[#*`]/g, "");
  const hits = term.toLowerCase().split(" ").map(t => plain.toLowerCase().indexOf(t)).filter(i => i >= 0);
  const start = hits.length ? Math.max(0, Math.min(...hits) - 100) : 0;
  return `${start ? "…" : ""}${plain.slice(start, start + 600)}${plain.length > start + 600 ? "…" : ""}`;
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const q = normalizeSearch(one(params.q) ?? "");
  const r = q ? await globalSearch(q, { type: one(params.type), page: Number(one(params.page) || 1) }) : null;
  if (q) { trackEvent({ type: "SEARCH", query: q, path: "/search" }); after(() => Promise.resolve()); }
  return <Container className="max-w-5xl space-y-7 py-10">
    <header><h1 className="text-3xl font-semibold">Find what you need</h1><p className="mt-3 text-ink-muted">Search products, services, platforms, guides and classes. Open a result for its complete published information.</p></header>
    <SearchBar size="lg" defaultValue={q} autoFocus />
    {!r ? <p className="text-ink-muted">Try Outlier, FAFSA application, BankMobile, Shopify or residential proxies.</p> : <>
      <nav aria-label="Search result types" className="flex flex-wrap gap-2">{Object.entries(SEARCH_TYPES).map(([key,label]) => {
        const total = key === "all" ? [r.platforms,r.guides,r.categories,r.classes,r.resources,r.sections].reduce((n,g)=>n+g.total,0) : r[key as Exclude<keyof typeof SEARCH_TYPES,"all">].total;
        return <Link key={key} href={`/search?${new URLSearchParams({q,type:key})}`} aria-current={r.type===key?"page":undefined} className={`rounded-full border px-3 py-2 text-sm ${r.type===key?"border-primary bg-primary-soft text-primary":"border-border text-ink-muted"}`}>{label} ({total})</Link>;
      })}</nav>
      <p className="text-sm text-ink-muted">{r.total} matching published result{r.total===1?"":"s"} for “{q}”{r.totalPages>1?` · Page ${r.page} of ${r.totalPages}`:""}</p>
      {!r.total && <div className="rounded-xl border border-border bg-surface p-6"><h2 className="font-semibold">No published matches yet</h2><p className="mt-2 text-sm text-ink-muted">Try a provider name, a shorter phrase or a topic. Draft and unpublished content does not appear in search.</p><Link href="/guides" className="mt-4 inline-block text-primary">Browse guides</Link></div>}
      {r.page>r.totalPages && r.total>0 && <Link href={`/search?${new URLSearchParams({q,type:r.type})}`} className="text-primary">Return to the first page of results</Link>}
      <Group title="Products, services & platforms" count={r.platforms.total}>
        {r.platforms.items.map(p=><Result key={p.id} title={p.name} href={directoryPlatformPath(p)} image={p.logoUrl} description={p.tagline || excerpt(p.overview,q)} label={p.section.name} action="View complete profile">
          <Facts entries={[["Work / service type",p.workType],["Countries / regions",p.countries.join(", ")||p.geoAvailability],["Payment methods",p.paymentMethods.join(", ")]]}/>
          {p.overview && <Details title="Read overview" content={p.overview}/>}
          <Link href={`/search?${new URLSearchParams({q:p.name,type:"guides"})}`} className="block w-fit text-sm text-primary hover:underline">Related guides and preparation</Link>
        </Result>)}
      </Group>
      <Group title="Guides" count={r.guides.total}>
        {r.guides.items.map(g=><Result key={g.id} title={g.title} href={`/guides/${g.slug}`} image={g.featuredImageUrl} label={g.section.name} description={g.shortDescription || excerpt(g.content,q)} action="Read full guide">
          <p className="text-xs text-ink-muted">{g.difficulty.toLowerCase()} · {g.readingMinutes ? `${g.readingMinutes} min read · ` : ""}{g.isPaid?"Paid":"Free"}</p>
          {g.shortDescription && <p className="whitespace-pre-wrap text-sm text-ink-muted">{excerpt(g.content,q)}</p>}
        </Result>)}
      </Group>
      <Group title="Topics, product niches & categories" count={r.categories.total}>
        {r.categories.items.map(c=><Result key={c.id} title={c.name} href={searchCategoryPath(c)} image={c.imageUrl} label={c.section?.name} description={c.shortDescription || excerpt(c.description,q)} action="Explore full topic">{c.description && <Details title="About this topic" content={c.description}/>}</Result>)}
      </Group>
      <Group title="Classes & training" count={r.classes.total}>
        {r.classes.items.map(c=><Result key={c.id} title={c.title} href={`/classes/${c.slug}`} image={c.coverImageUrl} label={c.category.replaceAll("_"," ")} description={excerpt(c.description,q)} action="View class and sessions">
          <Facts entries={[["Instructor",c.instructor?.name],["Duration",`${c.durationMinutes} minutes`],["Price",new Intl.NumberFormat("en",{style:"currency",currency:c.currency}).format(c.priceCents/100)],["Level",c.level.toLowerCase()]]}/>
          {c.whatYouLearn && <Details title="What you will learn" content={c.whatYouLearn}/>}
        </Result>)}
      </Group>
      <Group title="Resources & official services" count={r.resources.total}>
        {r.resources.items.map(res=><Result key={res.id} title={res.name} href={res.officialUrl || res.websiteUrl ? `/r/${res.slug}` : "/resources"} label={res.category.replaceAll("_"," ")} description={res.description} action={res.officialUrl || res.websiteUrl ? "Visit official resource" : "Browse resource directory"}>
          <Facts entries={[["Country / region",[res.country,res.region].filter(Boolean).join(", ")],["Availability",res.availability],["Requirements",res.requirements],["Verification",res.verificationRequirements],["Fees",res.fees],["Processing time",res.processingTime],["Currencies",res.currencies],["Last reviewed",res.lastReviewedAt?.toLocaleDateString("en-GB")]]}/>
        </Result>)}
      </Group>
      <Group title="Sections" count={r.sections.total}>{r.sections.items.map(s=><Result key={s.id} title={s.name} href={`/${s.slug}`} description={s.description || s.tagline} action="Explore section"/>)}</Group>
      <Pagination basePath="/search" searchParams={{q,type:r.type}} page={r.page} totalPages={r.totalPages}/>
    </>}
  </Container>;
}

function Group({title,count,children}:{title:string;count:number;children:React.ReactNode[]}) {
  if (!children.length) return null;
  return <section className="space-y-4"><h2 className="text-xl font-semibold">{title} <span className="text-sm font-normal text-ink-muted">({count})</span></h2><div className="grid gap-4">{children}</div></section>;
}
function Result({title,href,description,image,label,action,children}:{title:string;href:string;description?:string|null;image?:string|null;label?:string;action:string;children?:React.ReactNode}) {
  return <article className="min-w-0 space-y-4 rounded-xl border border-border bg-surface p-5 sm:p-6">
    <div className="flex gap-4">{image && <Image src={image} alt="" width={64} height={64} unoptimized={!image.startsWith("/api/media/")} className="h-16 w-16 shrink-0 rounded-lg object-contain"/>}<div className="min-w-0">{label && <p className="mb-1 text-xs text-primary">{label}</p>}<h3 className="break-words text-lg font-semibold"><Link href={href} className="hover:text-primary">{title}</Link></h3></div></div>
    {description && <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-muted">{description}</p>}{children}
    <Link href={href} className="inline-block rounded-full border border-primary/40 px-4 py-2 text-sm font-medium text-primary hover:bg-primary-soft">{action}</Link>
  </article>;
}
function Facts({entries}:{entries:[string,string|null|undefined][]}) {const values=entries.filter(([,v])=>v);return values.length?<dl className="grid gap-3 text-sm sm:grid-cols-2">{values.map(([label,value])=><div key={label} className="min-w-0"><dt className="text-xs text-ink-subtle">{label}</dt><dd className="mt-1 whitespace-pre-wrap break-words">{value}</dd></div>)}</dl>:null;}
function Details({title,content}:{title:string;content:string}) {return <details className="rounded-lg border border-border p-4"><summary className="cursor-pointer text-sm font-medium">{title}</summary><div className="prose-guide mt-3 break-words text-sm" dangerouslySetInnerHTML={{__html:renderMarkdown(content)}}/></details>;}
