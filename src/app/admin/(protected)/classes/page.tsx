import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { listClassesForAdmin } from "@/lib/admin/content";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { ContentStatusBadge } from "@/components/admin/status-badge";
import { RowActions, type RowAction } from "@/components/admin/row-actions";
import { formatCents } from "@/lib/format";
import {
  submitClassForReview,
  publishClass,
  unpublishClass,
  archiveClass,
  deleteClass,
} from "./actions";

export const metadata: Metadata = { title: "Classes" };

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

export default async function AdminClassesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin("classes.view");
  const sp = await searchParams;
  const status = one(sp.status) ?? "ALL";
  const classes = await listClassesForAdmin(status);

  return (
    <>
      <PageHeader
        title="Classes"
        description={`${classes.length} class${classes.length === 1 ? "" : "es"}`}
        actions={
          <Button href="/admin/classes/new" size="sm">
            <Plus className="h-4 w-4" /> New class
          </Button>
        }
      />
      <PageBody className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-1 border-b border-border">
          {TABS.map((t) => {
            const active = status === t.key;
            return (
              <Link
                key={t.key}
                href={t.key === "ALL" ? "/admin/classes" : `/admin/classes?status=${t.key}`}
                className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${
                  active ? "border-primary text-primary" : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </div>

        {classes.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-surface py-16 text-center">
            <p className="text-sm font-medium text-ink">No classes here</p>
            <Link href="/admin/classes/new" className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
              Create a class
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border bg-surface">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-ink-subtle">
                  <th className="px-3 py-2.5">Class</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Price</th>
                  <th className="px-3 py-2.5">Upcoming</th>
                  <th className="px-3 py-2.5">Bookings</th>
                  <th className="w-10 px-3 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {classes.map((c) => {
                  const rowActions: RowAction[] = [
                    { kind: "link", label: "Edit", href: `/admin/classes/${c.id}` },
                  ];
                  if (c.status === "PUBLISHED") {
                    rowActions.push({ kind: "link", label: "View on site", href: `/classes/${c.slug}`, external: true });
                    rowActions.push({ kind: "action", label: "Unpublish", run: unpublishClass.bind(null, c.id) });
                  } else {
                    rowActions.push({ kind: "action", label: "Submit for review", run: submitClassForReview.bind(null, c.id) });
                    rowActions.push({ kind: "action", label: "Publish", run: publishClass.bind(null, c.id) });
                  }
                  if (c.status !== "ARCHIVED") {
                    rowActions.push({ kind: "action", label: "Archive", run: archiveClass.bind(null, c.id) });
                  }
                  rowActions.push({
                    kind: "action",
                    label: "Delete",
                    run: deleteClass.bind(null, c.id),
                    danger: true,
                    confirm: `Delete "${c.title}" permanently?`,
                  });
                  return (
                    <tr key={c.id} className="hover:bg-white/[.02]">
                      <td className="px-3 py-2.5">
                        <Link href={`/admin/classes/${c.id}`} className="font-medium text-ink hover:text-primary">
                          {c.title}
                        </Link>
                        <p className="text-xs text-ink-subtle">
                          {c.category.replace(/_/g, " ").toLowerCase()}
                          {c.instructor && ` · ${c.instructor}`}
                          {c.featured && " · featured"}
                        </p>
                      </td>
                      <td className="px-3 py-2.5">
                        <ContentStatusBadge status={c.status} />
                      </td>
                      <td className="px-3 py-2.5 text-ink-muted">
                        {c.priceCents === 0 ? "Free" : formatCents(c.priceCents, c.currency)}
                      </td>
                      <td className="px-3 py-2.5 text-ink-muted">{c.upcomingSessions}</td>
                      <td className="px-3 py-2.5 text-ink-muted">{c.bookings}</td>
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
      </PageBody>
    </>
  );
}
