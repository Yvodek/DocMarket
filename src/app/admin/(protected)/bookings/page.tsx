import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/current-admin";
import { listBookingsForAdmin } from "@/lib/admin/content";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { Pagination } from "@/components/ui/pagination";
import { BookingStatusBadge } from "@/components/admin/status-badge";
import { ExportCsvLink } from "@/components/admin/export-csv-link";
import { formatCents } from "@/lib/format";

export const metadata: Metadata = { title: "Bookings" };

const TABS = [
  { key: "ALL", label: "All" },
  { key: "PAID", label: "Paid" },
  { key: "PENDING", label: "Pending" },
  { key: "PAYMENT_INITIATED", label: "Awaiting payment" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REFUNDED", label: "Refunded" },
  { key: "EXPIRED", label: "Expired" },
];

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin("bookings.view");
  const sp = await searchParams;
  const status = one(sp.status) ?? "ALL";
  const q = one(sp.q);
  const page = Number(one(sp.page) ?? "1") || 1;

  const { bookings, total, totalPages, page: current } = await listBookingsForAdmin({
    status,
    q,
    page,
  });

  const exportQs = new URLSearchParams();
  if (status !== "ALL") exportQs.set("status", status);
  if (q) exportQs.set("q", q);

  return (
    <>
      <PageHeader
        title="Bookings"
        description={`${total} booking${total === 1 ? "" : "s"}`}
        actions={
          <ExportCsvLink href={`/api/admin/export/bookings${exportQs.toString() ? `?${exportQs}` : ""}`} />
        }
      />
      <PageBody className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-1 border-b border-border">
          {TABS.map((t) => {
            const active = status === t.key;
            const qs = new URLSearchParams();
            if (t.key !== "ALL") qs.set("status", t.key);
            if (q) qs.set("q", q);
            return (
              <Link
                key={t.key}
                href={`/admin/bookings${qs.toString() ? `?${qs}` : ""}`}
                className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${
                  active ? "border-primary text-primary" : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </div>

        <form className="flex flex-wrap gap-2" action="/admin/bookings">
          {status !== "ALL" && <input type="hidden" name="status" value={status} />}
          <input
            name="q"
            defaultValue={q}
            placeholder="Search by booking #, name or email…"
            className="h-9 flex-1 rounded-md border border-border-strong bg-background px-3 text-sm text-ink outline-none focus:border-primary"
          />
          <button className="h-9 rounded-md border border-border-strong bg-surface px-3 text-sm font-medium">Search</button>
        </form>

        {bookings.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-surface py-16 text-center">
            <p className="text-sm font-medium text-ink">No bookings here</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border bg-surface">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-ink-subtle">
                  <th className="px-3 py-2.5">Booking</th>
                  <th className="px-3 py-2.5">Attendee</th>
                  <th className="px-3 py-2.5">Class</th>
                  <th className="px-3 py-2.5">Session</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-white/[.02]">
                    <td className="px-3 py-2.5">
                      <Link href={`/admin/bookings/${b.id}`} className="font-medium text-ink hover:text-primary">
                        {b.bookingNumber}
                      </Link>
                      <p className="text-xs text-ink-subtle">{shortDate(b.createdAt)}</p>
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="text-ink">{b.name}</p>
                      <p className="text-xs text-ink-subtle">{b.email}</p>
                    </td>
                    <td className="px-3 py-2.5 text-ink-muted">{b.classTitle}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-ink-muted">{shortDate(b.startsAt)}</td>
                    <td className="px-3 py-2.5">
                      <BookingStatusBadge status={b.status} />
                    </td>
                    <td className="px-3 py-2.5 text-ink-muted">
                      {b.amountCents === 0 ? "Free" : formatCents(b.amountCents, b.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          basePath="/admin/bookings"
          searchParams={{ q, status: status === "ALL" ? undefined : status }}
          page={current}
          totalPages={totalPages}
        />
      </PageBody>
    </>
  );
}
