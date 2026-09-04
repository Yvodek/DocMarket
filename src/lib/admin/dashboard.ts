import { prisma } from "@/lib/prisma";

function daysAgo(n: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

export type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;

export async function getDashboardData() {
  const monthStart = daysAgo(29);
  const weekStart = daysAgo(6);

  const [
    guidesPublished,
    guidesDraft,
    guidesPending,
    platforms,
    resources,
    classes,
    upcomingSessions,
    bookingsPaid,
    bookingsWeek,
    revenueAgg,
    guideViews,
    searches,
    resourceClicks,
    popularGuides,
    sectionViewGroups,
    recentBookings,
    pendingContent,
    topSearches,
  ] = await Promise.all([
    prisma.guide.count({ where: { status: "PUBLISHED" } }),
    prisma.guide.count({ where: { status: "DRAFT" } }),
    prisma.guide.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.platform.count({ where: { status: "PUBLISHED" } }),
    prisma.resource.count({ where: { status: "PUBLISHED" } }),
    prisma.class.count({ where: { status: "PUBLISHED" } }),
    prisma.classSession.count({
      where: { isCancelled: false, startsAt: { gte: new Date() } },
    }),
    prisma.booking.count({ where: { status: "PAID" } }),
    prisma.booking.count({ where: { status: "PAID", paidAt: { gte: weekStart } } }),
    prisma.booking.aggregate({
      where: { status: "PAID" },
      _sum: { amountCents: true },
    }),
    prisma.analyticsEvent.count({
      where: { type: "GUIDE_VIEW", createdAt: { gte: monthStart } },
    }),
    prisma.analyticsEvent.count({
      where: { type: "SEARCH", createdAt: { gte: monthStart } },
    }),
    prisma.analyticsEvent.count({
      where: { type: "RESOURCE_CLICK", createdAt: { gte: monthStart } },
    }),
    prisma.guide.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { viewCount: "desc" },
      take: 6,
      select: { slug: true, title: true, viewCount: true },
    }),
    prisma.analyticsEvent.groupBy({
      by: ["entityId"],
      where: {
        type: "SECTION_VIEW",
        entityId: { not: null },
        createdAt: { gte: monthStart },
      },
      _count: { _all: true },
      orderBy: { _count: { entityId: "desc" } },
      take: 8,
    }),
    prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { class: { select: { title: true } } },
    }),
    prisma.guide.findMany({
      where: { status: "PENDING_REVIEW" },
      orderBy: { updatedAt: "desc" },
      take: 6,
      select: { id: true, slug: true, title: true, updatedAt: true },
    }),
    prisma.analyticsEvent.groupBy({
      by: ["query"],
      where: {
        type: "SEARCH",
        query: { not: null },
        createdAt: { gte: monthStart },
      },
      _count: { _all: true },
      orderBy: { _count: { query: "desc" } },
      take: 8,
    }),
  ]);

  const sectionIds = sectionViewGroups
    .map((g) => g.entityId)
    .filter(Boolean) as string[];
  const sections = sectionIds.length
    ? await prisma.section.findMany({
        where: { id: { in: sectionIds } },
        select: { id: true, name: true, slug: true },
      })
    : [];
  const sectionViews = sectionViewGroups
    .map((g) => {
      const s = sections.find((x) => x.id === g.entityId);
      return s ? { name: s.name, slug: s.slug, views: g._count._all } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return {
    totals: {
      guidesPublished,
      guidesDraft,
      guidesPending,
      platforms,
      resources,
      classes,
      upcomingSessions,
      bookingsPaid,
      bookingsWeek,
      revenueCents: revenueAgg._sum.amountCents ?? 0,
      guideViews,
      searches,
      resourceClicks,
    },
    popularGuides,
    sectionViews,
    topSearches: topSearches.map((t) => ({
      query: t.query ?? "",
      count: t._count._all,
    })),
    recentBookings: recentBookings.map((b) => ({
      bookingNumber: b.bookingNumber,
      classTitle: b.class.title,
      name: b.name,
      email: b.email,
      status: b.status,
      amountCents: b.amountCents,
      currency: b.currency,
      createdAt: b.createdAt.toISOString(),
    })),
    pendingContent: pendingContent.map((g) => ({
      id: g.id,
      slug: g.slug,
      title: g.title,
      updatedAt: g.updatedAt.toISOString(),
    })),
  };
}
