import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedClasses } from "@/lib/content";
import { brand } from "@/lib/config/brand";
import { Container } from "@/components/ui/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Pagination } from "@/components/ui/pagination";
import { ClassCard } from "@/components/site/cards";

export const metadata: Metadata = {
  title: `Classes — ${brand.name}`,
  description: "Book live training on FAFSA, marketplaces, remote work and more.",
};

const CATEGORIES = [
  "FAFSA",
  "MARKETPLACE",
  "REMOTE_WORK",
  "VERIFICATION",
  "ONLINE_BUSINESS",
  "FREELANCING",
  "AI_WORK",
  "DIGITAL_SKILLS",
];

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function ClassesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const category = one(sp.category);
  const level = one(sp.level);
  const page = Number(one(sp.page) ?? "1") || 1;

  const { classes, total, totalPages } = await getPublishedClasses({
    category,
    level,
    page,
  });

  return (
    <Container className="flex flex-col gap-8 py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Classes" }]} />
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Classes</h1>
        <p className="mt-1 text-ink-muted">
          {total} live training sessions — no account required to book.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/classes"
          className={`rounded-full border px-3 py-1 text-xs ${
            !category ? "border-primary bg-primary-soft text-primary" : "border-border-strong text-ink-muted hover:text-ink"
          }`}
        >
          All
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c}
            href={`/classes?category=${c}`}
            className={`rounded-full border px-3 py-1 text-xs ${
              category === c ? "border-primary bg-primary-soft text-primary" : "border-border-strong text-ink-muted hover:text-ink"
            }`}
          >
            {c.replace(/_/g, " ").toLowerCase()}
          </Link>
        ))}
      </div>

      {classes.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-surface py-16 text-center text-sm text-ink-subtle">
          No classes scheduled here yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((c) => (
            <ClassCard key={c.slug} klass={c} />
          ))}
        </div>
      )}

      <Pagination
        basePath="/classes"
        searchParams={{ category, level }}
        page={page}
        totalPages={totalPages}
      />
    </Container>
  );
}
