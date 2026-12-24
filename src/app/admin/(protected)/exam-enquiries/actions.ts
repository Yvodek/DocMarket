"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth/current-admin";
import type { ActionResult } from "@/lib/admin/form";

const update = z.object({
  id: z.string().uuid(),
  status: z.enum(["NEW", "CONTACTED", "CLOSED", "SPAM"]),
  adminNote: z.string().trim().max(2000).optional(),
});

export async function updateExamEnquiry(_: ActionResult | undefined, form: FormData): Promise<ActionResult> {
  const admin = await assertAdmin("bookings.manage");
  const parsed = update.safeParse({ id: form.get("id"), status: form.get("status"), adminNote: form.get("adminNote") ?? undefined });
  if (!parsed.success) return { ok: false, error: "Invalid update." };
  const { id, status, adminNote } = parsed.data;
  try {
    await prisma.$transaction(async (tx) => {
      const before = await tx.examEnquiry.findUnique({ where: { id }, select: { status: true } });
      if (!before) throw new Error("missing");
      await tx.examEnquiry.update({ where: { id }, data: { status, adminNote: adminNote || null } });
      await tx.auditLog.create({ data: { adminId: admin.id, action: "exam.enquiry.update", entityType: "ExamEnquiry", entityId: id, metadata: { from: before.status, to: status } } });
    });
  } catch {
    return { ok: false, error: "Unable to update this enquiry." };
  }
  revalidatePath("/admin/exam-enquiries");
  return { ok: true, message: "Enquiry updated." };
}
