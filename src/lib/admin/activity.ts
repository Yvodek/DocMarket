import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export const ACTIVITY_PAGE_SIZE = 40;

const ACTION_LABELS: Record<string, string> = {
  "admin.login": "Signed in",
  "admin.logout": "Signed out",
  "document.create": "Created a document",
  "document.update": "Edited a document",
  "document.publish": "Published a document",
  "document.hide": "Hid a document",
  "document.archive": "Archived a document",
  "document.unarchive": "Restored a document to draft",
  "document.delete": "Deleted a document",
  "document.restore": "Restored a deleted document",
  "document.duplicate": "Duplicated a document",
  "document.file.upload": "Uploaded a document file",
  "document.file.replace": "Replaced a document file",
  "document.cover.upload": "Uploaded a cover image",
  "document.cover.remove": "Removed a cover image",
  "document.preview.upload": "Uploaded a preview",
  "document.preview.remove": "Removed a preview",
  "document.mark_available": "Marked a document available",
  "document.mark_unavailable": "Marked a document unavailable",
  "category.create": "Added a category",
  "category.update": "Edited a category",
  "category.delete": "Deleted a category",
  "category.hide": "Hid a category",
  "category.show": "Showed a category",
  "category.image.upload": "Uploaded a category image",
  "category.image.remove": "Removed a category image",
  "order.refund": "Marked an order refunded",
  "order.resend_access_email": "Re-sent an access email",
  "access.revoke": "Revoked document access",
  "access.restore": "Restored document access",
  "access.reset_downloads": "Reset a download count",
  "access.extend": "Extended document access",
};

export function humanizeAction(action: string): string {
  if (ACTION_LABELS[action]) return ACTION_LABELS[action];
  if (action.startsWith("document.bulk."))
    return `Bulk ${action.slice("document.bulk.".length)} on documents`;
  return action.replace(/[._]/g, " ");
}

export type ActivityFilters = {
  entityType?: string;
  adminId?: string;
  page?: number;
};

export async function listActivity(f: ActivityFilters) {
  const page = Math.max(1, f.page ?? 1);
  const where: Prisma.AuditLogWhereInput = {};
  if (f.entityType && f.entityType !== "ALL") where.entityType = f.entityType;
  if (f.adminId && f.adminId !== "ALL") where.adminId = f.adminId;

  const [rows, total, admins] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ACTIVITY_PAGE_SIZE,
      take: ACTIVITY_PAGE_SIZE,
      include: { admin: { select: { name: true, email: true } } },
    }),
    prisma.auditLog.count({ where }),
    prisma.admin.findMany({ select: { id: true, name: true } }),
  ]);

  return {
    entries: rows.map((r) => ({
      id: r.id,
      action: r.action,
      label: humanizeAction(r.action),
      entityType: r.entityType,
      entityId: r.entityId,
      adminName: r.admin?.name ?? "System",
      metadata: r.metadata as Record<string, unknown> | null,
      createdAt: r.createdAt.toISOString(),
    })),
    admins,
    total,
    page,
    pageSize: ACTIVITY_PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(total / ACTIVITY_PAGE_SIZE)),
  };
}
