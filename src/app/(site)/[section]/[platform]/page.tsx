import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getPlatformBySlug } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import { trackEvent } from "@/lib/analytics-track";
import { brand } from "@/lib/config/brand";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { Container } from "@/components/ui/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { GuideCard, ResourceRow } from "@/components/site/cards";

type Params = { section: string; platform: string };

type GuideItem = {
  slug: string;
  title: string;
  shortDescription: string | null;
  difficulty: string;
  readingMinutes: number | null;
  isPaid: boolean;
  category: { name: string; slug: string } | null;
};

function GuideBlock({ title, items }: { title: string; items: GuideItem[] }) {
  if (items.length === 0) return null;
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold text-ink">{title}</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {items.map((g) => (
          <GuideCard key={g.slug} guide={{ ...g, section: null }} />
        ))}
      </div>
    </section>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { section, platform } = await params;
  const data = await getPlatformBySlug(section, platform);
  if (!data) return {};
  const p = data.platform;
  return {
    title: p.seoTitle ?? `${p.name} — how to apply, requirements & pay`,
    description: p.seoDescription ?? p.tagline ?? undefined,
    alternates: { canonical: `/${section}/${p.slug}` },
  };
}

export default async function PlatformPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { section, platform } = await params;
  const data = await getPlatformBySlug(section, platform);
  if (!data) notFound();
  const { platform: p, guides, payoutResources, payoutGuide } = data;

  trackEvent({
    type: "PLATFORM_VIEW",
    path: `/${section}/${p.slug}`,
    entityType: "Platform",
    entityId: p.id,
  });

  const hasCategories = guides.some((g) => g.category);
  let applyGuides: GuideItem[];
  let assessGuides: GuideItem[];
  let payGuides: GuideItem[];
  let otherGuides: GuideItem[];
  if (hasCategories) {
    applyGuides = guides.filter((g) => g.category?.slug === "remote-applying");
    assessGuides = guides.filter((g) => g.category?.slug === "remote-assessment-prep");
    payGuides = guides.filter((g) => g.category?.slug === "remote-payouts");
    otherGuides = guides.filter(
      (g) =>
        !g.category ||
        !["remote-applying", "remote-assessment-prep", "remote-payouts"].includes(
          g.category.slug
        )
    );
  } else {
    applyGuides = guides.filter((g) => /apply|start|onboard/i.test(g.title));
    assessGuides = guides.filter((g) => /assessment|test|prep|qualif/i.test(g.title));
    payGuides = guides.filter((g) => /pay|withdraw|bank/i.test(g.title));
    otherGuides = guides.filter(
      (g) => !applyGuides.includes(g) && !assessGuides.includes(g) && !payGuides.includes(g)
    );
  }

  return (
    <Container className="flex max-w-4xl flex-col gap-10 py-12">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: p.section.name, path: `/${section}` },
          { name: p.name, path: `/${section}/${p.slug}` },
        ])}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: p.section.name, href: `/${section}` },
          { label: p.name },
        ]}
      />

      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {p.name}
        </h1>
        {p.tagline && <p className="text-lg text-ink-muted">{p.tagline}</p>}
        {p.officialUrl && (
          <a
            href={p.officialUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border-strong px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-primary/50"
          >
            Official site <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </header>

      {p.overview && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold text-ink">Overview</h2>
          <div
            className="prose-guide max-w-none text-sm"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(p.overview) }}
          />
        </section>
      )}

      <dl className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-surface p-6 sm:grid-cols-2">
        {[
          ["Type of work", p.workType],
          ["Availability", p.geoAvailability],
          ["Skills needed", p.skillsNeeded],
        ].map(([k, v]) =>
          v ? (
            <div key={k}>
              <dt className="text-xs uppercase tracking-wide text-ink-subtle">{k}</dt>
              <dd className="mt-1 text-sm text-ink">{v}</dd>
            </div>
          ) : null
        )}
        {p.requirements && (
          <div className="sm:col-span-2">
            <dt className="text-xs uppercase tracking-wide text-ink-subtle">Requirements</dt>
            <dd
              className="prose-guide mt-1 text-sm"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(p.requirements) }}
            />
          </div>
        )}
      </dl>

      <GuideBlock title="How to apply" items={applyGuides} />
      <GuideBlock title="Assessment prep" items={assessGuides} />

      {assessGuides.length > 0 && (
        <p className="rounded-lg border border-border bg-surface p-4 text-xs text-ink-subtle">
          Assessment prep here covers what each test evaluates and how to practise
          for it. It does not provide answers — submitting work that isn&apos;t your
          own breaks platform rules and usually ends in a permanent ban.
        </p>
      )}

      <GuideBlock title="More guides" items={[...payGuides, ...otherGuides]} />

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-ink">Getting paid</h2>
        <p className="text-sm text-ink-muted">
          How {p.name} pays, and legitimate accounts to receive it.
          {payoutGuide && (
            <>
              {" "}
              Start with{" "}
              <Link href={`/guides/${payoutGuide.slug}`} className="font-medium text-primary hover:underline">
                {payoutGuide.title}
              </Link>
              .
            </>
          )}
        </p>
        {payoutResources.length > 0 && (
          <div className="flex flex-col gap-3">
            {payoutResources.map((r) => (
              <ResourceRow key={r.slug} resource={r} />
            ))}
          </div>
        )}
      </section>

      {p.earningInfo && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold text-ink">Earning structure</h2>
          <div
            className="prose-guide max-w-none text-sm"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(p.earningInfo) }}
          />
        </section>
      )}

      <div className="rounded-xl border border-border bg-surface p-6">
        <h2 className="font-semibold text-ink">Book a class</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Get a live walkthrough of applying to {p.name} and preparing for its assessments.
        </p>
        <Link
          href="/classes?category=REMOTE_WORK"
          className="mt-3 inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-black hover:bg-primary-hover"
        >
          Browse classes
        </Link>
      </div>

      <p className="text-xs text-ink-subtle">
        {brand.name} is not affiliated with {p.name}. Apply only through the
        official site with accurate information. Never use fake identities or
        bypass application requirements.
      </p>
    </Container>
  );
}
