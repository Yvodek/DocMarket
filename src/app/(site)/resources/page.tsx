import type { Metadata } from "next";
import { getResources } from "@/lib/content";
import { brand } from "@/lib/config/brand";
import { Container } from "@/components/ui/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Pagination } from "@/components/ui/pagination";
import { ResourceRow } from "@/components/site/cards";

export const metadata: Metadata = {
  title: `Resource directory — ${brand.name}`,
  description:
    "A reviewed directory of banks, payment processors, escrow providers, marketplaces and learning resources.",
};

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const category = one(sp.category);
  const q = one(sp.q);
  const page = Number(one(sp.page) ?? "1") || 1;

  const { resources, total, totalPages, categories } = await getResources({
    category,
    q,
    page,
  });

  return (
    <Container className="flex flex-col gap-8 py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Resources" }]} />
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          Resource directory
        </h1>
        <p className="mt-1 text-ink-muted">
          {total} reviewed resources. Always confirm current terms with the
          provider directly.
        </p>
      </div>

      <form className="flex flex-wrap gap-2" action="/resources">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search resources…"
          className="h-10 flex-1 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink outline-none focus:border-primary"
        />
        <select
          name="category"
          defaultValue={category ?? ""}
          className="h-10 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c.replace(/_/g, " ").toLowerCase()}
            </option>
          ))}
        </select>
        <button className="h-10 rounded-md bg-primary px-4 text-sm font-semibold text-black">
          Filter
        </button>
      </form>

      {resources.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-surface py-16 text-center text-sm text-ink-subtle">
          No resources match your filters yet.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {resources.map((r) => (
            <ResourceRow key={r.slug} resource={r} />
          ))}
        </div>
      )}

      <Pagination
        basePath="/resources"
        searchParams={{ q, category }}
        page={page}
        totalPages={totalPages}
      />

      <p className="text-xs text-ink-subtle">
        Listing a resource is not an endorsement. {brand.name} has no affiliation
        with these providers unless stated.
      </p>
    </Container>
  );
}
