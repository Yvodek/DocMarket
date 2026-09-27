import {guideNeighbours} from "@/lib/platform-guides";
import { GuideDownloadOffer } from "@/components/site/guide-download-offer";
import {readRelatedLinks} from "@/lib/platform-guide-config";
import {GuideVideo} from "@/components/site/guide-video";
import { proxyTopicPath } from "@/lib/proxy-config";
import { directoryPlatformPath } from "@/lib/directory-platform-path";
import { marketplaceCategoryPath } from "@/lib/marketplace-config";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { Clock, BarChart2 } from "lucide-react";
import { getGuideBySlug } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import { prisma } from "@/lib/prisma";
import { trackEvent } from "@/lib/analytics-track";
import { brand } from "@/lib/config/brand";
import { sectionPath } from "@/lib/sections";
import {
  JsonLd,
  articleJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
} from "@/lib/seo/jsonld";
import { Container } from "@/components/ui/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const g = await getGuideBySlug(slug);
  if (!g) return {};
  return {
    title: g.seoTitle ?? `${g.title} — ${brand.name}`,
    description: g.seoDescription ?? g.shortDescription ?? undefined,
    alternates: { canonical: g.canonicalUrl ?? `/guides/${g.slug}` },
    openGraph: {
      title: g.seoTitle ?? g.title,
      description: g.seoDescription ?? g.shortDescription ?? undefined,
      type: "article",
    },
  };
}

const DIFF: Record<string, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

export default async function GuidePage({
  params, searchParams,
}: {
  params: Promise<Params>; searchParams:Promise<{platform?:string}>;
}) {
  const { slug } = await params;
  const guide = await getGuideBySlug(slug);
  if (!guide) notFound();
  const contextId=(await searchParams).platform;
  const primary=guide.platform?.status==="PUBLISHED"&&guide.platform.section.isActive?guide.platform:null;
  const contexts=[...(primary?[primary]:[]),...guide.platforms];
  const context=contexts.find(p=>p.id===contextId)||primary||guide.platforms[0];
  const contextPath=context?`/${context.section.slug}/${context.slug}`:null;
  const neighbours=context?await guideNeighbours(guide.id,context.id):{previous:null,next:null};
  const relatedLinks=readRelatedLinks(guide.relatedLinks);

  trackEvent({
    type: "GUIDE_VIEW",
    path: `/guides/${guide.slug}`,
    entityType: "Guide",
    entityId: guide.id,
  });
  after(() =>
    prisma.guide
      .update({ where: { id: guide.id }, data: { viewCount: { increment: 1 } } })
      .catch(() => {})
  );

  const faq = Array.isArray(guide.faq)
    ? (guide.faq as { q: string; a: string }[])
    : [];

  const graph = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      ...(guide.section.parent ? [{name:guide.section.parent.name,path:sectionPath(guide.section.parent.slug)}] : []),
            { name: guide.section.name, path: sectionPath(guide.section.slug) },
      ...(context&&contextPath?[{name:context.name,path:contextPath}]:[]),
      { name: guide.title, path: `/guides/${guide.slug}` },
    ]),
    articleJsonLd({
      title: guide.title,
      description: guide.seoDescription ?? guide.shortDescription,
      path: `/guides/${guide.slug}`,
      image: guide.featuredImageUrl,
      author: guide.authorName,
      datePublished: guide.publishedAt,
      dateModified: guide.contentUpdatedAt ?? guide.publishedAt,
    }),
    ...(faq.length > 0 ? [faqJsonLd(faq)] : []),
  ];

  return (
    <Container className="flex max-w-3xl flex-col gap-8 py-12">
      <JsonLd data={graph} />
      {(guide.platforms.length > 0 || guide.categories.length > 0) && <nav aria-label="Related platforms and categories" className="flex flex-wrap gap-2">{guide.platforms.map((p) => <Link key={p.slug} href={directoryPlatformPath(p)} className="rounded-full border border-border px-3 py-1 text-xs text-primary">{p.name}</Link>)}{guide.categories.filter((c) => c.isDirectory).map((c) => <Link key={c.slug} href={c.section?.slug === "proxies" ? proxyTopicPath(c) : c.section?.slug === "marketplace" ? marketplaceCategoryPath(c) : `/remote-work/categories/${c.slug}`} className="rounded-full border border-border px-3 py-1 text-xs text-primary">{c.name}</Link>)}</nav>}
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          ...(guide.section.parent ? [{label:guide.section.parent.name,href:sectionPath(guide.section.parent.slug)}] : []),
            { label: guide.section.name, href: sectionPath(guide.section.slug) },
          ...(context&&contextPath?[{label:context.name,href:contextPath}]:[]),
          { label: guide.title },
        ]}
      />

      <header className="flex flex-col gap-3">
        <span className="text-xs font-medium uppercase tracking-wide text-primary">
          {guide.section.name}
          {guide.category ? ` · ${guide.category.name}` : ""}
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {guide.title}
        </h1>
        {guide.shortDescription && (
          <p className="text-lg text-ink-muted">{guide.shortDescription}</p>
        )}
        <div className="flex flex-wrap items-center gap-4 text-xs text-ink-subtle">
          {guide.authorName && <span>By {guide.authorName}</span>}
          {guide.publishedAt && (
            <span>
              Updated{" "}
              {new Date(guide.contentUpdatedAt ?? guide.publishedAt).toLocaleDateString(
                brand.locale,
                { year: "numeric", month: "long", day: "numeric" }
              )}
            </span>
          )}
          <span className="flex items-center gap-1">
            <BarChart2 className="h-3.5 w-3.5" /> {DIFF[guide.difficulty]}
          </span>
          {guide.readingMinutes && (
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {guide.readingMinutes} min read
            </span>
          )}
        </div>
      </header>

      {guide.guideType&&<p className="text-sm text-primary">{guide.guideType.name}</p>}
      <GuideDownloadOffer guideId={guide.id}/>
      {guide.featuredImageUrl&&<GuideImage src={guide.featuredImageUrl} title={guide.title}/>}
      <article
        className="prose-guide max-w-none"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(guide.content) }}
      />

      {guide.preparationTips&&<section className="space-y-3"><h2 className="text-xl font-semibold">Preparation tips</h2><div className="prose-guide" dangerouslySetInnerHTML={{__html:renderMarkdown(guide.preparationTips)}}/></section>}
      {guide.videoUrl&&<GuideVideo url={guide.videoUrl} title={guide.title}/>}
      {relatedLinks.length>0&&<section className="space-y-3"><h2 className="text-xl font-semibold">Related resources</h2><ul className="space-y-2">{relatedLinks.map((link,i)=><li key={i}><a href={link.url} className="text-sm text-primary hover:underline" rel="noopener noreferrer">{link.title}</a></li>)}</ul></section>}
      {context && (
        <div className="rounded-xl border border-border bg-surface p-5 text-sm">
          Part of{" "}
          <Link
            href={contextPath!}
            className="font-medium text-primary hover:underline"
          >
            {context.name}
          </Link>
        </div>
      )}

      {faq.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-ink">FAQ</h2>
          <div className="flex flex-col gap-4">
            {faq.map((f, i) => (
              <div key={i} className="border-b border-border pb-4">
                <h3 className="font-medium text-ink">{f.q}</h3>
                <p className="mt-1 text-sm text-ink-muted">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {guide.relatedTo.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-ink">Related guides</h2>
          <ul className="flex flex-col gap-2">
            {guide.relatedTo.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/guides/${r.slug}`}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  {r.title}
                </Link>
                {r.shortDescription && (
                  <span className="text-sm text-ink-subtle"> — {r.shortDescription}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {(neighbours.previous||neighbours.next)&&<nav aria-label="Platform guide navigation" className="grid gap-4 sm:grid-cols-2">{([["Previous",neighbours.previous],["Next",neighbours.next]] as const).map(([label,g])=>g?<Link key={label} href={`/guides/${g.slug}?platform=${context!.id}`} className="rounded-xl border border-border p-4 text-sm text-primary"><span className="block text-xs text-ink-muted">{label} guide</span>{g.title}</Link>:<span key={label}/>)}</nav>}
      <p className="rounded-lg border border-border bg-surface p-4 text-xs text-ink-subtle">
        This guide is educational. Always follow the official process and contact
        the provider&apos;s support for account-specific problems.
      </p>
    </Container>
  );
}

function GuideImage({src,title}:{src:string;title:string}) {
 // eslint-disable-next-line @next/next/no-img-element
 return <img src={src} alt={title} className="max-h-96 w-full rounded-xl object-cover"/>;
}
