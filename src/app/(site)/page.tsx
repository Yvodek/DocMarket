import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { brand } from "@/lib/config/brand";
import { getHomeData } from "@/lib/content";
import { sectionPath } from "@/lib/sections";
import { SectionIcon } from "@/lib/section-icons";
import { JsonLd, organizationJsonLd, websiteJsonLd } from "@/lib/seo/jsonld";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { SearchBar } from "@/components/layout/search-bar";
import {
  GuideCard,
  ClassCard,
  PlatformCard,
  SearchExampleChips,
} from "@/components/site/cards";

const EXAMPLES = [
  "FAFSA application",
  "Remote work",
  "Handshake",
  "Outlier",
  "Chat moderation",
  "Marketplace setup",
  "Verification",
  "Banking",
  "Escrow",
];

export default async function HomePage() {
  const { sections, trendingGuides, latestGuides, remoteWork, popularClasses } =
    await getHomeData();

  return (
    <>
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_oklab,var(--color-primary)_18%,transparent),transparent)]" />
        <Container className="relative flex flex-col items-center gap-8 py-20 text-center sm:py-28">
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            {brand.tagline}
          </h1>
          <p className="max-w-2xl text-lg text-ink-muted">{brand.description}</p>

          <div className="w-full max-w-2xl">
            <SearchBar size="lg" />
          </div>
          <SearchExampleChips items={EXAMPLES} />

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/guides"
              className="inline-flex h-12 items-center rounded-full bg-primary px-6 text-sm font-semibold text-black hover:bg-primary-hover"
            >
              Explore guides
            </Link>
            <Link
              href="/remote-work"
              className="inline-flex h-12 items-center rounded-full border border-border-strong px-6 text-sm font-semibold text-ink hover:border-primary/50"
            >
              Find online work
            </Link>
            <Link
              href="/classes"
              className="inline-flex h-12 items-center rounded-full border border-border-strong px-6 text-sm font-semibold text-ink hover:border-primary/50"
            >
              Book a class
            </Link>
          </div>
        </Container>
      </section>

      {/* Popular categories */}
      <section className="py-20">
        <Container className="flex flex-col gap-10">
          <SectionHeading
            eyebrow="Categories"
            title="Where do you want to start?"
            description="Pick a topic and we'll walk you through it, step by step."
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {sections.map((s) => {
              return (
                <Link
                  key={s.slug}
                  href={sectionPath(s.slug)}
                  className="group flex flex-col gap-3 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary/40"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <SectionIcon slug={s.slug} className="h-5 w-5" />
                  </span>
                  <span className="font-medium text-ink group-hover:text-primary">
                    {s.name}
                  </span>
                  <span className="text-xs text-ink-subtle">
                    {s._count.guides + s._count.platforms} resources
                  </span>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Trending guides */}
      {trendingGuides.length > 0 && (
        <section className="border-t border-border bg-surface py-20">
          <Container className="flex flex-col gap-10">
            <div className="flex items-end justify-between">
              <SectionHeading eyebrow="Trending" title="Trending guides" />
              <Link href="/guides" className="hidden items-center gap-1 text-sm font-medium text-primary hover:underline sm:flex">
                All guides <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {trendingGuides.map((g) => (
                <GuideCard key={g.slug} guide={g} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Remote work */}
      {remoteWork.length > 0 && (
        <section className="py-20">
          <Container className="flex flex-col gap-10">
            <SectionHeading
              eyebrow="Remote work"
              title="Legitimate online work opportunities"
              description="Publicly documented platforms, with honest requirements and how to apply."
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {remoteWork.map((p) => (
                <PlatformCard key={p.slug} platform={p} sectionSlug="remote-work" />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Popular classes */}
      {popularClasses.length > 0 && (
        <section className="border-t border-border bg-surface py-20">
          <Container className="flex flex-col gap-10">
            <div className="flex items-end justify-between">
              <SectionHeading eyebrow="Training" title="Popular classes" />
              <Link href="/classes" className="hidden items-center gap-1 text-sm font-medium text-primary hover:underline sm:flex">
                All classes <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {popularClasses.map((c) => (
                <ClassCard key={c.slug} klass={c} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Latest resources */}
      {latestGuides.length > 0 && (
        <section className="py-20">
          <Container className="flex flex-col gap-10">
            <SectionHeading eyebrow="Latest" title="Recently published" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {latestGuides.map((g) => (
                <GuideCard key={g.slug} guide={g} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Compliance note */}
      <section className="border-t border-border py-14">
        <Container>
          <p className="mx-auto max-w-2xl text-center text-sm text-ink-subtle">
            {brand.name} provides educational guidance only. We help you follow
            official processes — we never help bypass verification, security or
            eligibility requirements. Always confirm details with the official
            provider.
          </p>
        </Container>
      </section>
    </>
  );
}
