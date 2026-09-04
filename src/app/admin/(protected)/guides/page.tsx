import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { prisma } from "@/lib/prisma";
import { listGuidesForAdmin, type AdminGuideFilters } from "@/lib/admin/content";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { GuidesTable } from "./guides-table";

export const metadata: Metadata = { title: "Guides" };

const TABS = [
  { key: "ALL", label: "All" },
  { key: "PUBLISHED", label: "Published" },
  { key: "PENDING_REVIEW", label: "In review" },
  { key: "DRAFT", label: "Drafts" },
  { key: "UNPUBLISHED", label: "Hidden" },
  { key: "ARCHIVED", label: "Archived" },
];

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function AdminGuidesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin("content.view");
  const sp = await searchParams;
  const filters: AdminGuideFilters = {
    q: one(sp.q),
    status: one(sp.status) ?? "ALL",
    section: one(sp.section),
    page: Number(one(sp.page) ?? "1") || 1,
  };

  const [{ guides, page, totalPages, total, statusCounts }, sections] =
    await Promise.all([
      listGuidesForAdmin(filters),
      prisma.section.findMany({
        orderBy: { displayOrder: "asc" },
        select: { slug: true, name: true },
      }),
    ]);

  return (
    <>
      <PageHeader
        title="Guides"
        description={`${total} guide${total === 1 ? "" : "s"}`}
        actions={
          <Button href="/admin/guides/new" size="sm">
            <Plus className="h-4 w-4" /> New guide
          </Button>
        }
      />
      <PageBody className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-1 border-b border-border">
          {TABS.map((t) => {
            const active = (filters.status ?? "ALL") === t.key;
            const qs = new URLSearchParams();
            if (filters.q) qs.set("q", filters.q);
            if (t.key !== "ALL") qs.set("status", t.key);
            return (
              <Link
                key={t.key}
                href={`/admin/guides${qs.toString() ? `?${qs}` : ""}`}
                className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${
                  active
                    ? "border-primary text-primary"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                {t.label}
                <span className="ml-1.5 text-xs text-ink-subtle">
                  {statusCounts[t.key] ?? 0}
                </span>
              </Link>
            );
          })}
        </div>

        <form className="flex flex-wrap gap-2" action="/admin/guides">
          {filters.status && filters.status !== "ALL" && (
            <input type="hidden" name="status" value={filters.status} />
          )}
          <input
            name="q"
            defaultValue={filters.q}
            placeholder="Search guides…"
            className="h-9 flex-1 rounded-md border border-border-strong bg-background px-3 text-sm text-ink outline-none focus:border-primary"
          />
          <select
            name="section"
            defaultValue={filters.section ?? ""}
            className="h-9 rounded-md border border-border-strong bg-background px-2 text-sm text-ink"
          >
            <option value="">All sections</option>
            {sections.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
          <button className="h-9 rounded-md border border-border-strong bg-surface px-3 text-sm font-medium">
            Filter
          </button>
        </form>

        <GuidesTable guides={guides} />

        <Pagination
          basePath="/admin/guides"
          searchParams={{
            q: filters.q,
            status: filters.status === "ALL" ? undefined : filters.status,
            section: filters.section,
          }}
          page={page}
          totalPages={totalPages}
        />
      </PageBody>
    </>
  );
}
