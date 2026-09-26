import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { listPlatformsForAdmin } from "@/lib/admin/content";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { ContentStatusBadge } from "@/components/admin/status-badge";
import { Pagination } from "@/components/ui/pagination";
import { RowActions, type RowAction } from "@/components/admin/row-actions";
import {
  submitPlatformForReview,
  publishPlatform,
  unpublishPlatform,
  archivePlatform,
  deletePlatform,
  duplicatePlatform,
} from "./actions";

export const metadata: Metadata = { title: "Platforms" };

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

export default async function AdminPlatformsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin("content.view");
  const sp = await searchParams;
  const status = one(sp.status) ?? "ALL";
  const section = one(sp.section);
  const q = one(sp.q);
  const { platforms, total, page, totalPages } = await listPlatformsForAdmin(status, section, q, Number(one(sp.page)) || 1);

  return (
    <>
      <PageHeader
        title="Platforms"
        description={`${total} platforms${section === "remote-work" ? " in Remote Work" : ""}`}
        actions={
          <Button href={section ? `/admin/platforms/new?section=${encodeURIComponent(section)}` : "/admin/platforms/new"} size="sm">
            <Plus className="h-4 w-4" /> New platform
          </Button>
        }
      />
      <PageBody className="flex flex-col gap-4">
        <form action="/admin/platforms" className="flex flex-wrap gap-2">
          {section && <input type="hidden" name="section" value={section} />}
          <input type="hidden" name="status" value={status} />
          <input name="q" defaultValue={q} aria-label="Search platforms" placeholder="Search platform names" className="h-10 min-w-0 flex-1 rounded-md border border-border-strong bg-surface px-3 text-sm" />
          <button className="rounded-md bg-primary px-4 text-sm font-semibold text-black">Search</button>
        </form>
        <div className="flex flex-wrap gap-1 border-b border-border">
          {TABS.map((t) => {
            const active = status === t.key;
            return (
              <Link
                key={t.key}
                href={`/admin/platforms?${new URLSearchParams({ status: t.key, ...(section ? { section } : {}), ...(q ? { q } : {}) })}`}
                className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${
                  active ? "border-primary text-primary" : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </div>

        {platforms.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-surface py-16 text-center">
            <p className="text-sm font-medium text-ink">No platforms here</p>
            <Link href="/admin/platforms/new" className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
              Add a platform
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border bg-surface">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-ink-subtle">
                  <th className="px-3 py-2.5">Platform</th>
                  <th className="px-3 py-2.5">Section</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Guides</th>
                  <th className="px-3 py-2.5">Views</th>
                  <th className="w-10 px-3 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {platforms.map((p) => {
                  const rowActions: RowAction[] = [
                    { kind: "link", label: "Edit", href: `/admin/platforms/${p.id}` },
                    { kind: "action", label: "Duplicate as draft", run: duplicatePlatform.bind(null, p.id) },
                  ];
                  if (p.status === "PUBLISHED") {
                    rowActions.push({
                      kind: "link",
                      label: "View on site",
                      href: `/${p.sectionSlug}/${p.slug}`,
                      external: true,
                    });
                    rowActions.push({ kind: "action", label: "Unpublish", run: unpublishPlatform.bind(null, p.id) });
                  } else {
                    rowActions.push({ kind: "action", label: "Submit for review", run: submitPlatformForReview.bind(null, p.id) });
                    rowActions.push({ kind: "action", label: "Publish", run: publishPlatform.bind(null, p.id) });
                  }
                  if (p.status !== "ARCHIVED") {
                    rowActions.push({ kind: "action", label: "Archive", run: archivePlatform.bind(null, p.id) });
                  }
                  rowActions.push({
                    kind: "action",
                    label: "Delete",
                    run: deletePlatform.bind(null, p.id),
                    danger: true,
                    confirm: `Delete "${p.name}" permanently?`,
                  });
                  return (
                    <tr key={p.id} className="hover:bg-white/[.02]">
                      <td className="px-3 py-2.5">
                        <Link href={`/admin/platforms/${p.id}`} className="font-medium text-ink hover:text-primary">
                          {p.name}
                        </Link>
                        <p className="text-xs text-ink-subtle">
                          {p.kind === "PROXY" ? "Proxy provider" : p.kind === "MARKETPLACE" ? "Marketplace" : "Remote work"} · /{p.slug}
                          {p.featured && " · featured"}
                        </p>
                      </td>
                      <td className="px-3 py-2.5 text-ink-muted">{p.sectionName}</td>
                      <td className="px-3 py-2.5">
                        <ContentStatusBadge status={p.status} />
                      </td>
                      <td className="px-3 py-2.5 text-ink-muted">{p.guideCount}</td>
                      <td className="px-3 py-2.5 text-ink-muted">{p.viewCount}</td>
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
        <Pagination basePath="/admin/platforms" searchParams={{ status, section, q }} page={page} totalPages={totalPages} />
      </PageBody>
    </>
  );
}
