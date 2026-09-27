import { z } from "zod";
export const PAYMENT_KINDS = ["PAYBILL", "TILL", "SEND_MONEY", "PAYPAL", "BANK", "CRYPTO"] as const;
export const paymentMethodSchema = z.object({
  kind: z.enum(PAYMENT_KINDS), label: z.string().trim().min(2).max(100),
  destination: z.string().trim().min(2).max(250), account: z.string().trim().max(160),
  network: z.string().trim().max(80), instructions: z.string().trim().max(1500),
  enabled: z.boolean(), displayOrder: z.coerce.number().int().min(0).max(10000),
}).superRefine((v, ctx) => {
  if ((v.kind === "PAYBILL" || v.kind === "BANK") && !v.account) ctx.addIssue({ code: "custom", message: "Enter an account number.", path: ["account"] });
  if (v.kind === "CRYPTO" && !v.network) ctx.addIssue({ code: "custom", message: "Enter the coin and network.", path: ["network"] });
});
export const saleSchema = z.object({ priceCents: z.coerce.number().int().min(1).max(100000000), currency: z.string().regex(/^[A-Z]{3}$/), enabled: z.boolean() });
export function canDownload(order: { status: string }) { return order.status === "CONFIRMED"; }
