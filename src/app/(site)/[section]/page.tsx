import Link from "next/link";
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
          ...(s.parent ? [{name:s.parent.name,path:`/${s.parent.slug}`}] : []),
          { name: s.name, path: `/${s.slug}` },
        ])}
      />
      <Breadcrumbs items={[{ label: "Home", href: "/" }, ...(s.parent ? [{label:s.parent.name,href:`/${s.parent.slug}`}] : []), { label: s.name }]} />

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

      {s.children.length > 0 && <section className="space-y-5" aria-label="Subcategories"><h2 className="text-2xl font-semibold">Choose your next step</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{s.children.map(child => <Link key={child.id} href={`/${child.slug}`} className="rounded-xl border border-border bg-surface p-6 transition-colors hover:border-primary/50"><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary"><SectionIcon slug={child.slug} className="h-5 w-5" /></span><h3 className="text-lg font-semibold">{child.name}</h3><p className="mt-2 text-sm text-ink-muted">{child.tagline || child.description}</p><span className="mt-4 block text-sm text-primary">Explore resources</span></Link>)}</div></section>}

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
