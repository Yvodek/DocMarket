"use server";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth/current-admin";
import { paymentMethodSchema } from "@/lib/guide-sales-config";
import type { ActionResult } from "@/lib/admin/form";
import { revalidatePath } from "next/cache";
export async function savePaymentMethod(_: ActionResult | undefined, form: FormData): Promise<ActionResult> {
  const admin = await assertAdmin("settings.manage");
  const parsed = paymentMethodSchema.safeParse({ ...Object.fromEntries(form), enabled: form.get("enabled") === "on" });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const id = String(form.get("id") || "");
  try {
    await prisma.$transaction(async tx => {
      const method = id ? await tx.manualPaymentMethod.update({ where: { id }, data: parsed.data }) : await tx.manualPaymentMethod.create({ data: parsed.data });
      await tx.auditLog.create({ data: { adminId: admin.id, action: "payment.instructions.save", entityType: "ManualPaymentMethod", entityId: method.id } });
    });
    revalidatePath("/admin/guide-sales"); revalidatePath("/guides", "layout");
    return { ok: true, message: "Payment instructions saved." };
  } catch { return { ok: false, error: "Unable to save payment instructions." }; }
}
export async function deletePaymentMethod(_: ActionResult | undefined, form: FormData): Promise<ActionResult> {
  const admin = await assertAdmin("settings.manage"), id = String(form.get("id") || "");
  await prisma.$transaction(async tx => {
    await tx.manualPaymentMethod.delete({ where: { id } });
    await tx.auditLog.create({ data: { adminId: admin.id, action: "payment.instructions.delete", entityType: "ManualPaymentMethod", entityId: id } });
  });
  revalidatePath("/admin/guide-sales"); return { ok: true, message: "Method deleted. Existing orders retain their instructions." };
}
export async function reviewGuideOrder(_: ActionResult | undefined, form: FormData): Promise<ActionResult> {
  const admin = await assertAdmin("settings.manage");
  const id = String(form.get("id") || ""), decision = String(form.get("decision") || "");
  if (!["CONFIRMED", "REJECTED", "REVOKED"].includes(decision)) return { ok: false, error: "Invalid decision." };
  const reference = String(form.get("verifiedReference") || "").trim();
  if (decision === "CONFIRMED" && (reference.length < 4 || reference.length > 160 || form.get("verified") !== "on")) return { ok: false, error: "Check the payment in your account, enter its verified transaction reference and tick the confirmation." };
  try {
    await prisma.$transaction(async tx => {
      const order = await tx.guideOrder.findUnique({ where: { id } });
      if (!order) throw new Error("Missing order");
      const expected = decision === "REVOKED" ? ["CONFIRMED"] : ["SUBMITTED"];
      const updated = await tx.guideOrder.updateMany({ where: { id, status: { in: expected } }, data: { status: decision, ...(decision === "CONFIRMED" ? { verifiedReference: `${order.methodId}:${reference.toUpperCase()}`, confirmedAt: new Date(), confirmedBy: admin.id } : {}) } });
      if (!updated.count) throw new Error("Order already reviewed");
      await tx.auditLog.create({ data: { adminId: admin.id, action: `guide.order.${decision.toLowerCase()}`, entityType: "GuideOrder", entityId: id } });
    });
    revalidatePath("/admin/guide-sales");
    return { ok: true, message: "Order updated. The customer can refresh their private order page." };
  } catch { return { ok: false, error: "Order already reviewed, or that verified payment reference has already been used." }; }
}
