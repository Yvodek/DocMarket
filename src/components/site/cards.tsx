import Link from "next/link";
import { Clock, BarChart2, ArrowRight, Star } from "lucide-react";
import { brand } from "@/lib/config/brand";

const DIFF_LABEL: Record<string, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

export function GuideCard({
  guide, platformContext,
}: {
  platformContext?: string;
  guide: {
    slug: string;
    title: string;
    shortDescription: string | null;
    difficulty: string;
    readingMinutes: number | null;
    isPaid: boolean;
    section?: { name: string } | null;
  };
}) {
  return (
    <Link
      href={`/guides/${guide.slug}${platformContext?`?platform=${platformContext}`:""}`}
      className="group flex flex-col gap-3 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary/40"
    >
      <div className="flex items-center gap-2 text-xs">
        {guide.section && (
          <span className="font-medium uppercase tracking-wide text-primary">
            {guide.section.name}
          </span>
        )}
        <span
          className={`rounded-full px-2 py-0.5 font-medium ${
            guide.isPaid
              ? "bg-accent-soft text-accent-hover"
              : "bg-primary-soft text-primary"
          }`}
        >
          {guide.isPaid ? "Paid" : "Free"}
        </span>
      </div>
      <h3 className="font-semibold text-ink transition-colors group-hover:text-primary">
        {guide.title}
      </h3>
      {guide.shortDescription && (
        <p className="line-clamp-2 text-sm text-ink-muted">
          {guide.shortDescription}
        </p>
      )}
      <div className="mt-auto flex items-center gap-4 pt-2 text-xs text-ink-subtle">
        <span className="flex items-center gap-1">
          <BarChart2 className="h-3.5 w-3.5" />
          {DIFF_LABEL[guide.difficulty] ?? guide.difficulty}
        </span>
        {guide.readingMinutes ? (
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {guide.readingMinutes} min
          </span>
        ) : null}
      </div>
    </Link>
  );
}

export function PlatformCard({
  platform,
  sectionSlug,
}: {
  platform: {
    slug: string;
    name: string;
    tagline: string | null;
    workType: string | null;
  };
  sectionSlug: string;
}) {
  return (
    <Link
      href={`/${sectionSlug}/${platform.slug}`}
      className="group flex items-start justify-between gap-3 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary/40"
    >
      <div className="min-w-0">
        <h3 className="font-semibold text-ink group-hover:text-primary">
          {platform.name}
        </h3>
        {platform.tagline && (
          <p className="mt-1 line-clamp-2 text-sm text-ink-muted">
            {platform.tagline}
          </p>
        )}
        {platform.workType && (
          <p className="mt-2 text-xs text-ink-subtle">{platform.workType}</p>
        )}
      </div>
      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
    </Link>
  );
}

function money(cents: number, currency: string = brand.currency) {
  return new Intl.NumberFormat(brand.locale, {
    style: "currency",
    currency,
  }).format(cents / 100);
}

export function ClassCard({
  klass,
}: {
  klass: {
    slug: string;
    title: string;
    description: string;
    durationMinutes: number;
    priceCents: number;
    currency: string;
    level: string;
    ratingAvg: number;
    ratingCount: number;
    instructor?: { name: string } | null;
    sessions?: { startsAt: Date }[];
  };
}) {
  const next = klass.sessions?.[0];
  return (
    <Link
      href={`/classes/${klass.slug}`}
      className="group flex flex-col gap-3 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary/40"
    >
      <div className="flex items-center justify-between gap-2 text-xs text-ink-subtle">
        <span>{DIFF_LABEL[klass.level] ?? klass.level}</span>
        {klass.ratingCount > 0 && (
          <span className="flex items-center gap-1 text-accent-hover">
            <Star className="h-3.5 w-3.5 fill-current" />
            {klass.ratingAvg.toFixed(1)}
          </span>
        )}
      </div>
      <h3 className="font-semibold text-ink group-hover:text-primary">
        {klass.title}
      </h3>
      <p className="line-clamp-2 text-sm text-ink-muted">{klass.description}</p>
      <div className="mt-auto flex items-center justify-between pt-2 text-xs text-ink-subtle">
        <span>
          {klass.instructor?.name ? `${klass.instructor.name} · ` : ""}
          {klass.durationMinutes} min
        </span>
        <span className="font-semibold text-ink">
          {klass.priceCents === 0 ? "Free" : money(klass.priceCents, klass.currency)}
        </span>
      </div>
      {next && (
        <p className="text-xs text-primary">
          Next session {new Date(next.startsAt).toLocaleDateString(brand.locale, { month: "short", day: "numeric" })}
        </p>
      )}
    </Link>
  );
}

export function ResourceRow({
  resource,
}: {
  resource: {
    slug: string;
    name: string;
    description: string | null;
    category: string;
    country: string | null;
    fees: string | null;
    officialUrl: string | null;
    websiteUrl: string | null;
    rating: number | null;
  };
}) {
  const url = resource.officialUrl || resource.websiteUrl;
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-ink">{resource.name}</h3>
          <span className="rounded bg-white/[.06] px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
            {resource.category.replace(/_/g, " ").toLowerCase()}
          </span>
          {resource.country && (
            <span className="text-xs text-ink-subtle">{resource.country}</span>
          )}
        </div>
        {resource.description && (
          <p className="mt-1 line-clamp-2 text-sm text-ink-muted">
            {resource.description}
          </p>
        )}
        {resource.fees && (
          <p className="mt-1 text-xs text-ink-subtle">Fees: {resource.fees}</p>
        )}
      </div>
      {url && (
        <a
          href={`/r/${resource.slug}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border-strong px-3.5 py-2 text-xs font-semibold text-ink hover:border-primary/50"
        >
          Visit site <ArrowRight className="h-3.5 w-3.5" />
        </a>
      )}
    </div>
  );
}

export function SearchExampleChips({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {items.map((t) => (
        <Link
          key={t}
          href={`/search?q=${encodeURIComponent(t)}`}
          className="rounded-full border border-border-strong bg-surface px-3 py-1 text-xs text-ink-muted transition-colors hover:border-primary/40 hover:text-ink"
        >
          {t}
        </Link>
      ))}
    </div>
  );
}
