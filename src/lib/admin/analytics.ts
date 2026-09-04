import { prisma } from "@/lib/prisma";
import type { AnalyticsEventType } from "@/generated/prisma/client";

function daysAgo(n: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

const EVENT_TYPES: AnalyticsEventType[] = [
  "PAGE_VIEW",
  "SECTION_VIEW",
  "GUIDE_VIEW",
  "PLATFORM_VIEW",
  "CLASS_VIEW",
  "SEARCH",
  "RESOURCE_CLICK",
  "BOOKING_START",
  "BOOKING_SUCCESS",
];

async function labelledTop(
  type: AnalyticsEventType,
  since: Date,
  resolve: (ids: string[]) => Promise<{ id: string; label: string }[]>,
  take = 8
) {
  const groups = await prisma.analyticsEvent.groupBy({
    by: ["entityId"],
    where: { type, entityId: { not: null }, createdAt: { gte: since } },
    _count: { _all: true },
    orderBy: { _count: { entityId: "desc" } },
    take,
  });
  const ids = groups.map((g) => g.entityId).filter(Boolean) as string[];
  if (ids.length === 0) return [];
  const rows = await resolve(ids);
  return groups
    .map((g) => {
      const r = rows.find((x) => x.id === g.entityId);
      return r ? { label: r.label, count: g._count._all } : null;
    })
    .filter((x): x is { label: string; count: number } => x !== null);
}

export type AnalyticsData = Awaited<ReturnType<typeof getAnalyticsData>>;

export async function getAnalyticsData(days: number) {
  const since = daysAgo(days - 1);

  const [
    typeCounts,
    bookingsCreated,
    bookingsPaid,
    revenueAgg,
    topSearches,
    popularGuides,
    sectionViews,
    topPlatforms,
    topResources,
    daily,
  ] = await Promise.all([
    prisma.analyticsEvent.groupBy({
      by: ["type"],
      where: { createdAt: { gte: since } },
      _count: { _all: true },
    }),
    prisma.booking.count({ where: { createdAt: { gte: since } } }),
    prisma.booking.count({ where: { status: "PAID", paidAt: { gte: since } } }),
    prisma.booking.aggregate({
      where: { status: "PAID", paidAt: { gte: since } },
      _sum: { amountCents: true },
    }),
    prisma.analyticsEvent.groupBy({
      by: ["query"],
      where: { type: "SEARCH", query: { not: null }, createdAt: { gte: since } },
      _count: { _all: true },
      orderBy: { _count: { query: "desc" } },
      take: 12,
    }),
    labelledTop("GUIDE_VIEW", since, async (ids) => {
      const rows = await prisma.guide.findMany({
        where: { id: { in: ids } },
        select: { id: true, title: true },
      });
      return rows.map((r) => ({ id: r.id, label: r.title }));
    }),
    labelledTop("SECTION_VIEW", since, async (ids) => {
      const rows = await prisma.section.findMany({
        where: { id: { in: ids } },
        select: { id: true, name: true },
      });
      return rows.map((r) => ({ id: r.id, label: r.name }));
    }),
    labelledTop("PLATFORM_VIEW", since, async (ids) => {
      const rows = await prisma.platform.findMany({
        where: { id: { in: ids } },
        select: { id: true, name: true },
      });
      return rows.map((r) => ({ id: r.id, label: r.name }));
    }),
    labelledTop("RESOURCE_CLICK", since, async (ids) => {
      const rows = await prisma.resource.findMany({
        where: { id: { in: ids } },
        select: { id: true, name: true },
      });
      return rows.map((r) => ({ id: r.id, label: r.name }));
    }),
    prisma.$queryRaw<{ day: Date; count: bigint }[]>`
      SELECT date_trunc('day', "createdAt") AS day, count(*)::bigint AS count
      FROM "analytics_events"
      WHERE "createdAt" >= ${since}
      GROUP BY 1
      ORDER BY 1 ASC
    `,
  ]);

  const byType: Record<string, number> = {};
  for (const t of EVENT_TYPES) byType[t] = 0;
  for (const g of typeCounts) byType[g.type] = g._count._all;

  return {
    days,
    byType,
    bookings: {
      created: bookingsCreated,
      paid: bookingsPaid,
      revenueCents: revenueAgg._sum.amountCents ?? 0,
    },
    topSearches: topSearches.map((t) => ({ query: t.query ?? "", count: t._count._all })),
    popularGuides,
    sectionViews,
    topPlatforms,
    topResources,
    daily: daily.map((d) => ({
      day: d.day.toISOString().slice(0, 10),
      count: Number(d.count),
    })),
  };
}
