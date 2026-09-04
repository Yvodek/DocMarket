import { prisma } from "@/lib/prisma";

// Every consequential admin action writes one of these (spec section 36 /
// old spec section 50). Failures here must never break the action that
// triggered them, so this always swallows its own errors.
export async function logActivity(input: {
  adminId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        adminId: input.adminId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        metadata: (input.metadata ?? undefined) as object | undefined,
      },
    });
  } catch (err) {
    console.error("[audit] failed to write activity log:", err);
  }
}
