"use server";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { orderHash, orderByToken, saleVisibility } from "@/lib/guide-sales";
import type { ActionResult } from "@/lib/admin/form";
const customer = z.object({ name: z.string().trim().min(2).max(100), email: z.string().trim().email().max(200), guideId: z.string().max(100), methodId: z.string().max(100) });
export async function createGuideOrder(_: ActionResult | undefined, form: FormData): Promise<ActionResult> {
  const parsed = customer.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, error: "Enter your name, email and a payment method." };
  const d = parsed.data, token = randomBytes(32).toString("hex");
  const [offer, method] = await Promise.all([
    prisma.guideDownload.findFirst({ where: { guideId: d.guideId, enabled: true, guide: saleVisibility }, include: { guide: { select: { title: true } } } }),
    prisma.manualPaymentMethod.findFirst({ where: { id: d.methodId, enabled: true } }),
  ]);
  if (!offer || !method) return { ok: false, error: "This guide or payment method is no longer available." };
  const email = d.email.toLowerCase();
  const made = await prisma.$transaction(async tx => {
    // Serialize requests for the same email across serverless instances.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${email}))`;
    if (await tx.guideOrder.count({ where: { email, createdAt: { gte: new Date(Date.now() - 3600000) } } }) >= 5) return false;
    await tx.guideOrder.create({ data: { guideId: offer.guideId, title: offer.guide.title, fileKey: offer.fileKey, fileName: offer.fileName, name: d.name, email, tokenHash: orderHash(token), amountCents: offer.priceCents, currency: offer.currency, methodId: method.id, methodSnapshot: { label: method.label, kind: method.kind, destination: method.destination, account: method.account, network: method.network, instructions: method.instructions }, expiresAt: new Date(Date.now() + 7 * 86400000) } });
    return true;
  });
  if (!made) return { ok: false, error: "Too many orders. Please wait before trying again." };
  redirect(`/guide-orders/${token}`);
}
export async function submitGuidePayment(token: string, _: ActionResult | undefined, form: FormData): Promise<ActionResult> {
  const ref = z.string().trim().min(4).max(160).safeParse(form.get("reference"));
  if (!ref.success) return { ok: false, error: "Enter the transaction reference from your payment receipt." };
  const order = await orderByToken(token);
  if (!order) return { ok: false, error: "Order not found." };
  const updated = await prisma.guideOrder.updateMany({ where: { id: order.id, status: "PENDING", expiresAt: { gt: new Date() } }, data: { paymentReference: ref.data, status: "SUBMITTED" } });
  revalidatePath(`/guide-orders/${token}`);
  return updated.count ? { ok: true, message: "Submitted for review. Download access opens only after payment is verified." } : { ok: false, error: "This order has already been submitted or has expired." };
}
