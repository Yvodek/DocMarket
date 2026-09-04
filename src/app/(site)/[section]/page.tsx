import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getSectionPageData } from "@/lib/content";
import { SectionIcon } from "@/lib/section-icons";
import { trackEvent } from "@/lib/analytics-track";
import { brand } from "@/lib/config/brand";
import { Container } from "@/components/ui/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { SectionHeading } from "@/components/ui/section-heading";
import { GuideCard, PlatformCard, ResourceRow } from "@/components/site/cards";

type Params = { section: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { section } = await params;
  const data = await getSectionPageData(section);
  if (!data) return {};
  const s = data.section;
  return {
    title: s.seoTitle ?? `${s.name} — ${brand.name}`,
    description: s.seoDescription ?? s.description ?? s.tagline ?? undefined,
    alternates: { canonical: `/${s.slug}` },
  };
}

export default async function SectionPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { section } = await params;
  const data = await getSectionPageData(section);
  if (!data) notFound();

  const { section: s, guides, platforms, relatedResources, categories } = data;

  trackEvent({ type: "SECTION_VIEW", path: `/${s.slug}`, entityType: "Section", entityId: s.id });

  return (
    <Container className="flex flex-col gap-10 py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: s.name }]} />

      <div className="flex flex-col gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <SectionIcon slug={s.slug} className="h-6 w-6" />
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {s.name}
        </h1>
        {(s.description || s.tagline) && (
          <p className="max-w-2xl text-ink-muted">{s.description ?? s.tagline}</p>
        )}
      </div>

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/guides?section=${s.slug}`}
              className="rounded-full border border-border-strong px-3 py-1 text-xs text-ink-muted hover:border-primary/40 hover:text-ink"
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      {platforms.length > 0 && (
        <div className="flex flex-col gap-5">
          <SectionHeading eyebrow="Platforms" title={`${s.name} platforms`} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {platforms.map((p) => (
              <PlatformCard key={p.slug} platform={p} sectionSlug={s.slug} />
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-5">
        <SectionHeading eyebrow="Guides" title="Step-by-step guides" />
        {guides.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-surface py-16 text-center text-sm text-ink-subtle">
            Guides for this section are coming soon.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((g) => (
              <GuideCard key={g.slug} guide={{ ...g, section: { name: s.name } }} />
            ))}
          </div>
        )}
      </div>

      {relatedResources.length > 0 && (
        <div className="flex flex-col gap-5">
          <SectionHeading eyebrow="Directory" title="Related resources" />
          <div className="flex flex-col gap-3">
            {relatedResources.map((r) => (
              <ResourceRow key={r.slug} resource={r} />
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-border bg-surface p-6">
        <h2 className="font-semibold text-ink">Prefer a guided session?</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Book a live class and get walked through {s.name.toLowerCase()} in real time.
        </p>
        <Link
          href={`/classes`}
          className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-black hover:bg-primary-hover"
        >
          Browse classes <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <p className="text-xs text-ink-subtle">
        Educational guidance only. Follow the official process and contact the
        provider&apos;s support for account-specific issues.
      </p>
    </Container>
  );
}
