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
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const guide = await getGuideBySlug(slug);
  if (!guide) notFound();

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
      { name: guide.section.name, path: sectionPath(guide.section.slug) },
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
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: guide.section.name, href: sectionPath(guide.section.slug) },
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

      <article
        className="prose-guide max-w-none"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(guide.content) }}
      />

      {guide.platform && (
        <div className="rounded-xl border border-border bg-surface p-5 text-sm">
          Part of{" "}
          <Link
            href={`/${guide.section.slug}/${guide.platform.slug}`}
            className="font-medium text-primary hover:underline"
          >
            {guide.platform.name}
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

      <p className="rounded-lg border border-border bg-surface p-4 text-xs text-ink-subtle">
        This guide is educational. Always follow the official process and contact
        the provider&apos;s support for account-specific problems.
      </p>
    </Container>
  );
}
