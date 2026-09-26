import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { GuideCard, PlatformCard, ClassCard, ResourceRow } from "@/components/site/cards";
import {
  SECTION_CLASS_CATEGORY,
  SECTION_DIRECTORY_TITLE,
} from "@/lib/section-layout";

type GuideLite = {
  slug: string;
  title: string;
  shortDescription: string | null;
  difficulty: string;
  readingMinutes: number | null;
  isPaid: boolean;
  category: { name: string; slug: string } | null;
};

type CategoryLite = {
  slug: string;
  name: string;
  description: string | null;
};

type PlatformLite = {
  slug: string;
  name: string;
  tagline: string | null;
  workType: string | null;
};

type ResourceLite = React.ComponentProps<typeof ResourceRow>["resource"];
type ClassLite = React.ComponentProps<typeof ClassCard>["klass"];

function GuideGrid({
  eyebrow,
  title,
  blurb,
  guides,
  sectionName,
  showEmpty = false,
  id,
}: {
  eyebrow: string;
  title: string;
  blurb?: string | null;
  guides: GuideLite[];
  sectionName: string;
  showEmpty?: boolean;
  id?: string;
}) {
  if (guides.length === 0 && !showEmpty) return null;
  return (
    <section id={id} className="flex scroll-mt-24 flex-col gap-5">
      <SectionHeading eyebrow={eyebrow} title={title} />
      {blurb && <p className="-mt-2 max-w-2xl text-sm text-ink-muted">{blurb}</p>}
      {guides.length === 0 && (
        <p className="rounded-xl border border-dashed border-border bg-surface p-5 text-sm text-ink-subtle">
          Guides coming soon. Published resources for this topic will appear here.
        </p>
      )}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {guides.map((g) => (
          <GuideCard key={g.slug} guide={{ ...g, section: { name: sectionName } }} />
        ))}
      </div>
    </section>
  );
}

export function SectionBlocks({
  sectionSlug,
  sectionName,
  categories,
  guides,
  platforms,
  resources,
  classes,
}: {
  sectionSlug: string;
  sectionName: string;
  categories: CategoryLite[];
  guides: GuideLite[];
  platforms: PlatformLite[];
  resources: ResourceLite[];
  classes: ClassLite[];
}) {
  const known = new Set(categories.map((c) => c.slug));
  const uncategorised = guides.filter((g) => !g.category || !known.has(g.category.slug));

  const directoryTitle = SECTION_DIRECTORY_TITLE[sectionSlug] ?? "Directory";
  const classCategory = SECTION_CLASS_CATEGORY[sectionSlug];
  const classesHref = classCategory ? `/classes?category=${classCategory}` : "/classes";

  return (
    <>
      {platforms.length > 0 && (
        <section className="flex flex-col gap-5">
          <SectionHeading eyebrow="Platforms" title="Where to work" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {platforms.map((p) => (
              <PlatformCard key={p.slug} platform={p} sectionSlug={sectionSlug} />
            ))}
          </div>
        </section>
      )}

      {categories.map((c) => (
        <GuideGrid
          key={c.slug}
          id={c.slug}
          showEmpty
          eyebrow="Guides"
          title={c.name}
          blurb={c.description}
          guides={guides.filter((g) => g.category?.slug === c.slug)}
          sectionName={sectionName}
        />
      ))}

      <GuideGrid
        eyebrow="Guides"
        title={categories.length > 0 ? "More guides" : "Step-by-step guides"}
        guides={uncategorised}
        sectionName={sectionName}
      />

      {resources.length > 0 && (
        <section className="flex flex-col gap-5">
          <SectionHeading eyebrow="Directory" title={directoryTitle} />
          <div className="flex flex-col gap-3">
            {resources.map((r) => (
              <ResourceRow key={r.slug} resource={r} />
            ))}
          </div>
        </section>
      )}

      {classCategory && (
        <section className="flex flex-col gap-5">
          <SectionHeading eyebrow="Live help" title={`Book a ${sectionName} class`} />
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
                Live {sectionName.toLowerCase()} classes will appear here.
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
      )}
    </>
  );
}
