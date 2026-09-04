"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { createPurchaseLookupToken } from "@/lib/magic-link";
import { sendEmail } from "@/lib/email/send-email";
import { bookingLookupEmail } from "@/lib/email/templates";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export type LookupState = { ok: boolean; message: string } | undefined;

export async function requestBookingLink(
  _prev: LookupState,
  formData: FormData
): Promise<LookupState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return { ok: false, message: "Enter a valid email address." };
  }
  const head = await headers();
  const ip =
    head.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    head.get("x-real-ip") ||
    "unknown";
  if (!rateLimit(`booking-link:${ip}`, 5, 15 * 60_000).ok) {
    return { ok: false, message: "Too many requests. Try again in a few minutes." };
  }

  const has = await prisma.booking.count({ where: { email, status: "PAID" } });
  if (has > 0) {
    const token = createPurchaseLookupToken(email);
    const base = process.env.NEXT_PUBLIC_SITE_URL ?? "";
    await sendEmail(
      bookingLookupEmail({
        to: email,
        lookupUrl: `${base}/my-bookings?t=${encodeURIComponent(token)}`,
      })
    ).catch((err) => console.error("[my-bookings] email failed:", err));
  }
  return {
    ok: true,
    message: "If that email has bookings, we've sent a link. Check your inbox.",
  };
}
