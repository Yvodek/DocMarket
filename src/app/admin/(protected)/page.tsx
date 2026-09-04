import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getDashboardData } from "@/lib/admin/dashboard";
import { brand } from "@/lib/config/brand";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { Card } from "@/components/admin/ui";
import { BookingStatusBadge } from "@/components/admin/status-badge";

export const metadata: Metadata = { title: "Dashboard" };

function money(cents: number) {
  return new Intl.NumberFormat(brand.locale, {
    style: "currency",
    currency: brand.currency,
  }).format(cents / 100);
}

function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

export default async function AdminDashboardPage() {
  await requireAdmin("dashboard.view");
  const d = await getDashboardData();

  return (
    <>
      <PageHeader title="Dashboard" description={`An overview of ${brand.name}.`} />
      <PageBody className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Revenue" value={money(d.totals.revenueCents)} sub={`${d.totals.bookingsPaid} paid bookings`} />
          <StatCard label="Bookings this week" value={String(d.totals.bookingsWeek)} href="/admin/bookings" />
          <StatCard label="Guide views (30d)" value={d.totals.guideViews.toLocaleString()} />
          <StatCard label="Searches (30d)" value={d.totals.searches.toLocaleString()} sub={`${d.totals.resourceClicks} resource clicks`} />
          <StatCard label="Published guides" value={String(d.totals.guidesPublished)} sub={`${d.totals.guidesDraft} drafts · ${d.totals.guidesPending} to review`} href="/admin/guides" />
          <StatCard label="Platforms" value={String(d.totals.platforms)} href="/admin/platforms" />
          <StatCard label="Resources" value={String(d.totals.resources)} href="/admin/resources" />
          <StatCard label="Upcoming sessions" value={String(d.totals.upcomingSessions)} sub={`${d.totals.classes} classes`} href="/admin/classes" />
        </div>

        {d.totals.guidesPending > 0 && (
          <Card className="border-primary/30 bg-primary-soft/40">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-ink">
                {d.totals.guidesPending} guide{d.totals.guidesPending === 1 ? "" : "s"} waiting for review
              </p>
              <Link href="/admin/guides?status=PENDING_REVIEW" className="text-xs font-medium text-primary hover:underline">
                Review now
              </Link>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="p-0">
            <div className="flex items-center justify-between border-b border-border px-5 py-3">
              <h2 className="text-sm font-semibold text-ink">Recent bookings</h2>
              <Link href="/admin/bookings" className="text-xs font-medium text-primary hover:underline">View all</Link>
            </div>
            {d.recentBookings.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-ink-subtle">No bookings yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {d.recentBookings.map((b) => (
                  <li key={b.bookingNumber} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{b.classTitle}</p>
                      <p className="truncate text-xs text-ink-subtle">{b.email} · {ago(b.createdAt)}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-sm font-medium text-ink">{money(b.amountCents)}</span>
                      <BookingStatusBadge status={b.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <div className="flex flex-col gap-6">
            <Card className="p-0">
              <div className="border-b border-border px-5 py-3">
                <h2 className="text-sm font-semibold text-ink">Most viewed guides</h2>
              </div>
              {d.popularGuides.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-ink-subtle">No data yet.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {d.popularGuides.map((g) => (
                    <li key={g.slug} className="flex items-center justify-between gap-3 px-5 py-2.5">
                      <Link href={`/guides/${g.slug}`} target="_blank" className="truncate text-sm text-ink hover:text-primary hover:underline">{g.title}</Link>
                      <span className="shrink-0 text-xs text-ink-muted">{g.viewCount} views</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="p-0">
              <div className="border-b border-border px-5 py-3">
                <h2 className="text-sm font-semibold text-ink">Top searches (30d)</h2>
              </div>
              {d.topSearches.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-ink-subtle">No searches recorded yet.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {d.topSearches.map((t) => (
                    <li key={t.query} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm">
                      <span className="truncate text-ink">{t.query}</span>
                      <span className="shrink-0 text-xs text-ink-muted">{t.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>

        {d.sectionViews.length > 0 && (
          <Card className="p-0">
            <div className="border-b border-border px-5 py-3">
              <h2 className="text-sm font-semibold text-ink">Section views (30d)</h2>
            </div>
            <ul className="divide-y divide-border">
              {d.sectionViews.map((s) => (
                <li key={s.slug} className="flex items-center justify-between px-5 py-2.5 text-sm">
                  <span className="text-ink">{s.name}</span>
                  <span className="text-xs text-ink-muted">{s.views} views</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </PageBody>
    </>
  );
}
