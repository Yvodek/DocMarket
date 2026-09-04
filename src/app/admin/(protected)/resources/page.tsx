import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { listResourcesForAdmin } from "@/lib/admin/content";
import { RESOURCE_CATEGORIES } from "@/lib/admin/content-schema";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { ContentStatusBadge } from "@/components/admin/status-badge";
import { RowActions, type RowAction } from "@/components/admin/row-actions";
import {
  submitResourceForReview,
  publishResource,
  unpublishResource,
  archiveResource,
  deleteResource,
} from "./actions";

export const metadata: Metadata = { title: "Resources" };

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

export default async function AdminResourcesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin("resources.view");
  const sp = await searchParams;
  const status = one(sp.status) ?? "ALL";
  const category = one(sp.category);
  const q = one(sp.q);
  const page = Number(one(sp.page) ?? "1") || 1;

  const { resources, totalPages, total, page: current } = await listResourcesForAdmin({
    status,
    category,
    q,
    page,
  });

  return (
    <>
      <PageHeader
        title="Resources"
        description={`${total} resource${total === 1 ? "" : "s"}`}
        actions={
          <Button href="/admin/resources/new" size="sm">
            <Plus className="h-4 w-4" /> New resource
          </Button>
        }
      />
      <PageBody className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-1 border-b border-border">
          {TABS.map((t) => {
            const active = status === t.key;
            const qs = new URLSearchParams();
            if (t.key !== "ALL") qs.set("status", t.key);
            if (category) qs.set("category", category);
            if (q) qs.set("q", q);
            return (
              <Link
                key={t.key}
                href={`/admin/resources${qs.toString() ? `?${qs}` : ""}`}
                className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${
                  active ? "border-primary text-primary" : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </div>

        <form className="flex flex-wrap gap-2" action="/admin/resources">
          {status !== "ALL" && <input type="hidden" name="status" value={status} />}
          <input
            name="q"
            defaultValue={q}
            placeholder="Search resources…"
            className="h-9 flex-1 rounded-md border border-border-strong bg-background px-3 text-sm text-ink outline-none focus:border-primary"
          />
          <select
            name="category"
            defaultValue={category ?? ""}
            className="h-9 rounded-md border border-border-strong bg-background px-2 text-sm text-ink"
          >
            <option value="">All categories</option>
            {RESOURCE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.replace(/_/g, " ").toLowerCase()}
              </option>
            ))}
          </select>
          <button className="h-9 rounded-md border border-border-strong bg-surface px-3 text-sm font-medium">Filter</button>
        </form>

        {resources.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-surface py-16 text-center">
            <p className="text-sm font-medium text-ink">No resources here</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border bg-surface">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-ink-subtle">
                  <th className="px-3 py-2.5">Resource</th>
                  <th className="px-3 py-2.5">Category</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Clicks</th>
                  <th className="w-10 px-3 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {resources.map((r) => {
                  const rowActions: RowAction[] = [
                    { kind: "link", label: "Edit", href: `/admin/resources/${r.id}` },
                  ];
                  if (r.status === "PUBLISHED") {
                    rowActions.push({ kind: "link", label: "Open link", href: `/r/${r.slug}`, external: true });
                    rowActions.push({ kind: "action", label: "Unpublish", run: unpublishResource.bind(null, r.id) });
                  } else {
                    rowActions.push({ kind: "action", label: "Submit for review", run: submitResourceForReview.bind(null, r.id) });
                    rowActions.push({ kind: "action", label: "Publish", run: publishResource.bind(null, r.id) });
                  }
                  if (r.status !== "ARCHIVED") {
                    rowActions.push({ kind: "action", label: "Archive", run: archiveResource.bind(null, r.id) });
                  }
                  rowActions.push({
                    kind: "action",
                    label: "Delete",
                    run: deleteResource.bind(null, r.id),
                    danger: true,
                    confirm: `Delete "${r.name}" permanently?`,
                  });
                  return (
                    <tr key={r.id} className="hover:bg-white/[.02]">
                      <td className="px-3 py-2.5">
                        <Link href={`/admin/resources/${r.id}`} className="font-medium text-ink hover:text-primary">
                          {r.name}
                        </Link>
                        <p className="text-xs text-ink-subtle">
                          /{r.slug}
                          {r.country && ` · ${r.country}`}
                          {r.featured && " · featured"}
                        </p>
                      </td>
                      <td className="px-3 py-2.5 text-ink-muted">{r.category.replace(/_/g, " ").toLowerCase()}</td>
                      <td className="px-3 py-2.5">
                        <ContentStatusBadge status={r.status} />
                      </td>
                      <td className="px-3 py-2.5 text-ink-muted">{r.clickCount}</td>
                      <td className="px-3 py-2.5">
                        <RowActions actions={rowActions} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          basePath="/admin/resources"
          searchParams={{
            q,
            status: status === "ALL" ? undefined : status,
            category,
          }}
          page={current}
          totalPages={totalPages}
        />
      </PageBody>
    </>
  );
}
