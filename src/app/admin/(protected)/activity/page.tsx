import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/current-admin";
import { listActivity, type ActivityFilters } from "@/lib/admin/activity";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { Pagination } from "@/components/ui/pagination";

export const metadata: Metadata = { title: "Activity" };

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function entityLink(type: string, id: string | null): string | null {
  if (!id) return null;
  if (type === "Document") return `/admin/documents/${id}/edit`;
  if (type === "Order") return `/admin/orders/${id}`;
  return null;
}

function ago(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(iso).toLocaleString();
}

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin("activity.view");
  const sp = await searchParams;
  const filters: ActivityFilters = {
    entityType: one(sp.type) ?? "ALL",
    adminId: one(sp.admin) ?? "ALL",
    page: Number(one(sp.page) ?? "1") || 1,
  };

  const { entries, admins, page, totalPages, total } =
    await listActivity(filters);

  const typeOptions = ["ALL", "Document", "Category", "Order", "AccessToken", "Admin"];

  return (
    <>
      <PageHeader
        title="Activity"
        description={`${total} recorded action${total === 1 ? "" : "s"}`}
      />
      <PageBody className="flex flex-col gap-4">
        <form className="flex flex-wrap gap-2 text-sm">
          <select
            name="type"
            defaultValue={filters.entityType}
            className="rounded-md border border-border-strong bg-background px-2.5 py-1.5"
          >
            {typeOptions.map((t) => (
              <option key={t} value={t}>
                {t === "ALL" ? "All areas" : t}
              </option>
            ))}
          </select>
          <select
            name="admin"
            defaultValue={filters.adminId}
            className="rounded-md border border-border-strong bg-background px-2.5 py-1.5"
          >
            <option value="ALL">All staff</option>
            {admins.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-md border border-border-strong bg-surface px-3 py-1.5 font-medium"
          >
            Apply
          </button>
        </form>

        {entries.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-surface py-16 text-center text-sm text-ink-subtle">
            No activity recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border bg-surface">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-ink-subtle">
                  <th className="px-3 py-2.5">Action</th>
                  <th className="px-3 py-2.5">Area</th>
                  <th className="px-3 py-2.5">Staff</th>
                  <th className="px-3 py-2.5">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {entries.map((e) => {
                  const href = entityLink(e.entityType, e.entityId);
                  const title =
                    (e.metadata?.title as string | undefined) ??
                    (e.metadata?.name as string | undefined) ??
                    (e.metadata?.orderNumber as string | undefined);
                  return (
                    <tr key={e.id} className="hover:bg-black/[.02]">
                      <td className="px-3 py-2.5">
                        <span className="font-medium text-ink">{e.label}</span>
                        {title && (
                          <span className="text-ink-subtle"> — {title}</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-ink-muted">
                        {href ? (
                          <Link href={href} className="hover:text-primary hover:underline">
                            {e.entityType}
                          </Link>
                        ) : (
                          e.entityType
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-ink-muted">{e.adminName}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-ink-subtle">
                        {ago(e.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          basePath="/admin/activity"
          searchParams={{
            type: filters.entityType === "ALL" ? undefined : filters.entityType,
            admin: filters.adminId === "ALL" ? undefined : filters.adminId,
          }}
          page={page}
          totalPages={totalPages}
        />
      </PageBody>
    </>
  );
}
