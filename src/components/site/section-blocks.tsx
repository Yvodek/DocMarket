import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { GuideCard, PlatformCard, ClassCard, ResourceRow } from "@/components/site/cards";
import type { SectionBlock } from "@/lib/section-layout";
import { getSectionLayout, SECTION_CLASS_CATEGORY } from "@/lib/section-layout";

type GuideLite = {
  slug: string;
  title: string;
  shortDescription: string | null;
  difficulty: string;
  readingMinutes: number | null;
  isPaid: boolean;
  category: { name: string; slug: string } | null;
};

type PlatformLite = {
  slug: string;
  name: string;
  tagline: string | null;
  workType: string | null;
};

type ResourceLite = React.ComponentProps<typeof ResourceRow>["resource"];
type ClassLite = React.ComponentProps<typeof ClassCard>["klass"] & { category?: string };

export function SectionBlocks({
  sectionSlug,
  sectionName,
  guides,
  platforms,
  resources,
  classes,
}: {
  sectionSlug: string;
  sectionName: string;
  guides: GuideLite[];
  platforms: PlatformLite[];
  resources: ResourceLite[];
  classes: ClassLite[];
}) {
  const { blocks } = getSectionLayout(sectionSlug);

  // Categories explicitly targeted by a guide block, so the "fallback"
  // block can show everything not already claimed elsewhere.
  const claimed = new Set(
    blocks.flatMap((b) => (b.kind === "guides" && b.category ? [b.category] : []))
  );

  return (
    <>
      {blocks.map((block, i) => (
        <Block
          key={i}
          block={block}
          sectionSlug={sectionSlug}
          sectionName={sectionName}
          guides={guides}
          platforms={platforms}
          resources={resources}
          classes={classes}
          claimed={claimed}
        />
      ))}
    </>
  );
}

function Block({
  block,
  sectionSlug,
  sectionName,
  guides,
  platforms,
  resources,
  classes,
  claimed,
}: {
  block: SectionBlock;
  sectionSlug: string;
  sectionName: string;
  guides: GuideLite[];
  platforms: PlatformLite[];
  resources: ResourceLite[];
  classes: ClassLite[];
  claimed: Set<string>;
}) {
  if (block.kind === "platforms") {
    if (platforms.length === 0) return null;
    return (
      <section className="flex flex-col gap-5">
        <SectionHeading eyebrow={block.eyebrow} title={block.title} />
        {block.blurb && <p className="-mt-2 max-w-2xl text-sm text-ink-muted">{block.blurb}</p>}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {platforms.map((p) => (
            <PlatformCard key={p.slug} platform={p} sectionSlug={sectionSlug} />
          ))}
        </div>
      </section>
    );
  }

  if (block.kind === "guides") {
    const matched = block.category
      ? guides.filter((g) => g.category?.slug === block.category)
      : [];
    const list =
      matched.length > 0
        ? matched
        : block.fallbackAll
          ? guides.filter((g) => !g.category || !claimed.has(g.category.slug))
          : [];
    if (list.length === 0) return null;
    return (
      <section className="flex flex-col gap-5">
        <SectionHeading eyebrow={block.eyebrow} title={block.title} />
        {block.blurb && <p className="-mt-2 max-w-2xl text-sm text-ink-muted">{block.blurb}</p>}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((g) => (
            <GuideCard key={g.slug} guide={{ ...g, section: { name: sectionName } }} />
          ))}
        </div>
      </section>
    );
  }

  if (block.kind === "resources") {
    const list = resources.filter((r) => block.categories.includes(r.category));
    if (list.length === 0) return null;
    return (
      <section className="flex flex-col gap-5">
        <SectionHeading eyebrow={block.eyebrow} title={block.title} />
        {block.blurb && <p className="-mt-2 max-w-2xl text-sm text-ink-muted">{block.blurb}</p>}
        <div className="flex flex-col gap-3">
          {list.map((r) => (
            <ResourceRow key={r.slug} resource={r} />
          ))}
        </div>
      </section>
    );
  }

  // class-cta
  const classCategory = SECTION_CLASS_CATEGORY[sectionSlug];
  const classesHref = classCategory
    ? `/classes?category=${classCategory}`
    : "/classes";

  return (
    <section className="flex flex-col gap-5">
      <SectionHeading eyebrow={block.eyebrow} title={block.title} />
      {block.blurb && <p className="-mt-2 max-w-2xl text-sm text-ink-muted">{block.blurb}</p>}
      {classes.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {classes.map((c) => (
              <ClassCard key={c.slug} klass={c} />
            ))}
          </div>
          <Link
            href={classesHref}
            className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            All {sectionName} classes <ArrowRight className="h-4 w-4" />
          </Link>
        </>
      ) : (
        <div className="rounded-xl border border-border bg-surface p-6">
          <p className="text-sm text-ink-muted">
            Live {sectionName.toLowerCase()} classes will appear here. Meanwhile, browse
            everything on offer.
          </p>
          <Link
            href={classesHref}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-black hover:bg-primary-hover"
          >
            Browse classes <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </section>
  );
}
