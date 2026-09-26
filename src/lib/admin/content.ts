import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export const ADMIN_PAGE_SIZE = 20;

// ---- Guides ----

export type AdminGuideFilters = {
  q?: string;
  status?: string;
  section?: string;
  page?: number;
};

export async function listGuidesForAdmin(f: AdminGuideFilters) {
  const page = Math.max(1, f.page ?? 1);
  const where: Prisma.GuideWhereInput = {};
  if (f.status && f.status !== "ALL")
    where.status = f.status as Prisma.GuideWhereInput["status"];
  if (f.section) where.section = { slug: f.section };
  if (f.q?.trim()) {
    where.OR = [
      { title: { contains: f.q.trim(), mode: "insensitive" } },
      { slug: { contains: f.q.trim(), mode: "insensitive" } },
      { keywords: { contains: f.q.trim(), mode: "insensitive" } },
    ];
  }

  const [rows, total, counts] = await Promise.all([
    prisma.guide.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      include: { section: { select: { name: true } } },
    }),
    prisma.guide.count({ where }),
    prisma.guide.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const statusCounts: Record<string, number> = { ALL: 0 };
  for (const c of counts) {
    statusCounts[c.status] = c._count._all;
    statusCounts.ALL += c._count._all;
  }

  return {
    guides: rows.map((g) => ({
      id: g.id,
      title: g.title,
      slug: g.slug,
      status: g.status,
      section: g.section.name,
      difficulty: g.difficulty,
      isPaid: g.isPaid,
      featured: g.featured,
      viewCount: g.viewCount,
      scheduledFor: g.scheduledFor?.toISOString() ?? null,
      updatedAt: g.updatedAt.toISOString(),
    })),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)),
    statusCounts,
  };
}

export function getGuideForEdit(id: string) {
  return prisma.guide.findUnique({
    where: { id },
    include: { tags: true, platforms: { select: { id: true } }, categories: { select: { id: true } }, relatedTo: { select: { id: true, title: true } } },
  });
}

/**
 * Reference data for the guide editor: section / category / platform
 * pickers plus a shortlist of guides to link as "related".
 */
export async function getGuideFormData(excludeId?: string) {
  const [sections, categories, platforms, guides, guideTypes] = await Promise.all([
    prisma.section.findMany({
      orderBy: { displayOrder: "asc" },
      select: { id: true, name: true },
    }),
    prisma.guideCategory.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, sectionId: true },
    }),
    prisma.platform.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, sectionId: true, categories: { select: { sectionId: true } } },
    }),
    prisma.guide.findMany({
      where: excludeId ? { id: { not: excludeId } } : undefined,
      orderBy: { title: "asc" },
      select: { id: true, title: true },
      take: 500,
    }),
    prisma.guideType.findMany({orderBy:[{displayOrder:"asc"},{name:"asc"}]}),
  ]);
  return { sections, categories, platforms, guides, guideTypes };
}

export function getSectionOptions() {
  return prisma.section.findMany({
    orderBy: { displayOrder: "asc" },
    select: { id: true, name: true, slug: true },
  });
}

export function getInstructorOptions() {
  return prisma.instructor.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

// ---- Platforms ----

export async function listPlatformsForAdmin(status?: string, section?: string, q?: string, page = 1) {
  const where: Prisma.PlatformWhereInput =
    status && status !== "ALL"
      ? { status: status as Prisma.PlatformWhereInput["status"] }
      : {};
  if (section) where.OR = [{ section: { slug: section } }, { categories: { some: { section: { slug: section } } } }];
  if (q) where.name = { contains: q.slice(0, 150), mode: "insensitive" };
  const total = await prisma.platform.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / 30));
  page = Math.min(totalPages, Math.max(1, Math.floor(page) || 1));
  const rows = await prisma.platform.findMany({
    where,
    skip: (page - 1) * 30,
    take: 30,
    orderBy: [{ section: { displayOrder: "asc" } }, { displayOrder: "asc" }],
    include: {
      section: { select: { name: true, slug: true } },
      _count: { select: { guides: true, relatedGuides: true } },
    },
  });
  return { total, page, totalPages, platforms: rows.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    sectionSlug: p.section.slug,
    sectionName: p.section.name,
    kind: p.kind,
    status: p.status,
    featured: p.featured,
    guideCount: p._count.guides + p._count.relatedGuides,
    viewCount: p.viewCount,
  })) };
}

export function getPlatformForEdit(id: string) {
  return prisma.platform.findUnique({ where: { id }, include: { categories: true, relatedGuides: { select: { id: true } } } });
}

export async function getPlatformDirectoryOptions() {
  const [categories, guides, section] = await Promise.all([
    prisma.guideCategory.findMany({ where: { isDirectory: true, directoryType: { in: ["PLATFORM", "PROXY_TYPE"] } }, orderBy: { displayOrder: "asc" }, select: { id: true, name: true, sectionId: true } }),
    prisma.guide.findMany({ orderBy: { title: "asc" }, take: 1000, select: { id: true, title: true, sectionId: true } }),
    prisma.section.findUnique({ where: { slug: "remote-work" }, select: { id: true } }),
  ]);
  return { categories, guides: guides.map((g) => ({ id: g.id, name: g.title, sectionId: g.sectionId })), defaultSectionId: section?.id };
}

// ---- Resources ----

export async function listResourcesForAdmin(f: {
  status?: string;
  category?: string;
  q?: string;
  page?: number;
}) {
  const page = Math.max(1, f.page ?? 1);
  const where: Prisma.ResourceWhereInput = {};
  if (f.status && f.status !== "ALL")
    where.status = f.status as Prisma.ResourceWhereInput["status"];
  if (f.category) where.category = f.category;
  if (f.q?.trim())
    where.OR = [
      { name: { contains: f.q.trim(), mode: "insensitive" } },
      { slug: { contains: f.q.trim(), mode: "insensitive" } },
    ];

  const [rows, total] = await Promise.all([
    prisma.resource.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
    }),
    prisma.resource.count({ where }),
  ]);
  return {
    resources: rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      category: r.category,
      country: r.country,
      status: r.status,
      featured: r.featured,
      clickCount: r.clickCount,
      lastReviewedAt: r.lastReviewedAt?.toISOString() ?? null,
    })),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)),
  };
}

export function getResourceForEdit(id: string) {
  return prisma.resource.findUnique({ where: { id } });
}

// ---- Classes ----

export async function listClassesForAdmin(status?: string) {
  const where: Prisma.ClassWhereInput =
    status && status !== "ALL"
      ? { status: status as Prisma.ClassWhereInput["status"] }
      : {};
  const rows = await prisma.class.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      instructor: { select: { name: true } },
      _count: { select: { bookings: true } },
      sessions: {
        where: { isCancelled: false, startsAt: { gte: new Date() } },
        select: { id: true },
      },
    },
  });
  return rows.map((c) => ({
    id: c.id,
    title: c.title,
    slug: c.slug,
    category: c.category,
    status: c.status,
    featured: c.featured,
    priceCents: c.priceCents,
    currency: c.currency,
    instructor: c.instructor?.name ?? null,
    bookings: c._count.bookings,
    upcomingSessions: c.sessions.length,
  }));
}

export function getClassForEdit(id: string) {
  return prisma.class.findUnique({
    where: { id },
    include: {
      sessions: { orderBy: { startsAt: "asc" } },
    },
  });
}

// ---- Bookings ----

export async function listBookingsForAdmin(f: {
  status?: string;
  q?: string;
  page?: number;
}) {
  const page = Math.max(1, f.page ?? 1);
  const where: Prisma.BookingWhereInput = {};
  if (f.status && f.status !== "ALL")
    where.status = f.status as Prisma.BookingWhereInput["status"];
  if (f.q?.trim())
    where.OR = [
      { bookingNumber: { contains: f.q.trim(), mode: "insensitive" } },
      { email: { contains: f.q.trim(), mode: "insensitive" } },
      { name: { contains: f.q.trim(), mode: "insensitive" } },
    ];

  const [rows, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      include: { class: { select: { title: true } }, session: { select: { startsAt: true } } },
    }),
    prisma.booking.count({ where }),
  ]);
  return {
    bookings: rows.map((b) => ({
      id: b.id,
      bookingNumber: b.bookingNumber,
      name: b.name,
      email: b.email,
      classTitle: b.class.title,
      startsAt: b.session.startsAt.toISOString(),
      status: b.status,
      amountCents: b.amountCents,
      currency: b.currency,
      createdAt: b.createdAt.toISOString(),
    })),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)),
  };
}
