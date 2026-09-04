import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSectionPageData } from "@/lib/content";
import { SectionIcon } from "@/lib/section-icons";
import { trackEvent } from "@/lib/analytics-track";
import { brand } from "@/lib/config/brand";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { Container } from "@/components/ui/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { SectionBlocks } from "@/components/site/section-blocks";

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

  const { section: s, guides, platforms, relatedResources, classes, categories } = data;

  trackEvent({ type: "SECTION_VIEW", path: `/${s.slug}`, entityType: "Section", entityId: s.id });

  return (
    <Container className="flex flex-col gap-12 py-12">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: s.name, path: `/${s.slug}` },
        ])}
      />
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

      <SectionBlocks
        sectionSlug={s.slug}
        sectionName={s.name}
        categories={categories.map((c) => ({
          slug: c.slug,
          name: c.name,
          description: c.description,
        }))}
        guides={guides}
        platforms={platforms}
        resources={relatedResources}
        classes={classes}
      />

      <p className="text-xs text-ink-subtle">
        Educational guidance only. Always follow the official process and contact
        the provider&apos;s support for account-specific issues. Nothing here
        supports using false identities or documents, or evading verification,
        security or platform rules.
      </p>
    </Container>
  );
}
