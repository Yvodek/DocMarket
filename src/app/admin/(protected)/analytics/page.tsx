import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getAnalyticsData } from "@/lib/admin/analytics";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { Card } from "@/components/admin/ui";
import { formatCents } from "@/lib/format";

export const metadata: Metadata = { title: "Analytics" };

const RANGES = [7, 30, 90];

const TYPE_LABELS: Record<string, string> = {
  PAGE_VIEW: "Page views",
  SECTION_VIEW: "Section views",
  GUIDE_VIEW: "Guide views",
  PLATFORM_VIEW: "Platform views",
  CLASS_VIEW: "Class views",
  SEARCH: "Searches",
  RESOURCE_CLICK: "Resource clicks",
  BOOKING_START: "Booking starts",
  BOOKING_SUCCESS: "Booking successes",
};

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin("analytics.view");
  const sp = await searchParams;
  const days = RANGES.includes(Number(one(sp.range))) ? Number(one(sp.range)) : 30;
  const data = await getAnalyticsData(days);

  const maxDaily = Math.max(1, ...data.daily.map((d) => d.count));

  return (
    <>
      <PageHeader
        title="Analytics"
        description={`Last ${days} days`}
        actions={
          <div className="flex gap-1 rounded-md border border-border p-0.5">
            {RANGES.map((r) => (
              <Link
                key={r}
                href={`/admin/analytics?range=${r}`}
                className={`rounded px-2.5 py-1 text-sm font-medium ${
                  r === days ? "bg-primary text-white" : "text-ink-muted hover:text-ink"
                }`}
              >
                {r}d
              </Link>
            ))}
          </div>
        }
      />
      <PageBody className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Page views" value={data.byType.PAGE_VIEW.toLocaleString()} />
          <StatCard label="Guide views" value={data.byType.GUIDE_VIEW.toLocaleString()} />
          <StatCard label="Searches" value={data.byType.SEARCH.toLocaleString()} />
          <StatCard label="Resource clicks" value={data.byType.RESOURCE_CLICK.toLocaleString()} />
          <StatCard label="Bookings started" value={data.bookings.created.toLocaleString()} />
          <StatCard label="Bookings paid" value={data.bookings.paid.toLocaleString()} />
          <StatCard
            label="Revenue"
            value={formatCents(data.bookings.revenueCents)}
            sub={`${days}-day paid bookings`}
          />
          <StatCard
            label="Booking conversion"
            value={
              data.byType.BOOKING_START > 0
                ? `${Math.round((data.byType.BOOKING_SUCCESS / data.byType.BOOKING_START) * 100)}%`
                : "—"
            }
            sub="success ÷ start events"
          />
        </div>

        <Card className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-ink">Daily events</h2>
          {data.daily.length === 0 ? (
            <p className="text-sm text-ink-subtle">No events recorded in this range.</p>
          ) : (
            <div className="flex h-32 items-end gap-1">
              {data.daily.map((d) => (
                <div key={d.day} className="group relative flex-1" title={`${d.day}: ${d.count}`}>
                  <div
                    className="w-full rounded-sm bg-primary/70 group-hover:bg-primary"
                    style={{ height: `${Math.max(2, Math.round((d.count / maxDaily) * 100))}%` }}
                  />
                </div>
              ))}
            </div>
          )}
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <TopList title="Top searches" rows={data.topSearches.map((s) => ({ label: s.query, count: s.count }))} empty="No searches yet." />
          <TopList title="Most-viewed guides" rows={data.popularGuides} empty="No guide views yet." />
          <TopList title="Section views" rows={data.sectionViews} empty="No section views yet." />
          <TopList title="Platform views" rows={data.topPlatforms} empty="No platform views yet." />
          <TopList title="Resource clicks" rows={data.topResources} empty="No resource clicks yet." />

          <Card className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-ink">All event types</h2>
            <ul className="flex flex-col divide-y divide-border text-sm">
              {Object.entries(TYPE_LABELS).map(([key, label]) => (
                <li key={key} className="flex items-center justify-between py-1.5">
                  <span className="text-ink-muted">{label}</span>
                  <span className="font-medium text-ink">{data.byType[key]?.toLocaleString() ?? 0}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </PageBody>
    </>
  );
}

function TopList({
  title,
  rows,
  empty,
}: {
  title: string;
  rows: { label: string; count: number }[];
  empty: string;
}) {
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-ink-subtle">{empty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border text-sm">
          {rows.map((r, i) => (
            <li key={i} className="flex items-center justify-between gap-3 py-1.5">
              <span className="truncate text-ink-muted">{r.label || "—"}</span>
              <span className="shrink-0 font-medium text-ink">{r.count.toLocaleString()}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
