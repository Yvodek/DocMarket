"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { createBookingForSession } from "@/lib/bookings";
import { getPaymentProvider } from "@/lib/payments";
import { fulfillPayment } from "@/lib/payment-fulfillment";

export type BookingState = {
  errors: Partial<Record<"name" | "email" | "phone" | "session" | "form", string>>;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizePhone(p: string) {
  const d = p.replace(/\D/g, "");
  if (d.startsWith("0")) return `254${d.slice(1)}`;
  if (d.startsWith("254")) return d;
  if (d.startsWith("7") || d.startsWith("1")) return `254${d}`;
  return d;
}

export async function startBooking(
  _prev: BookingState,
  formData: FormData
): Promise<BookingState> {
  const slug = String(formData.get("slug") ?? "");
  const sessionId = String(formData.get("sessionId") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phoneRaw = String(formData.get("phone") ?? "").trim();
  const method = String(formData.get("paymentMethod") ?? "mpesa");

  const errors: BookingState["errors"] = {};
  if (name.length < 2) errors.name = "Enter your name.";
  if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email.";
  if (!sessionId) errors.session = "Choose a session.";
  const phone = phoneRaw ? normalizePhone(phoneRaw) : "";
  if (method === "mpesa" && (!phone || phone.length !== 12)) {
    errors.phone = "Enter a valid M-Pesa phone number.";
  }
  if (Object.keys(errors).length) return { errors };

  const head = await headers();
  const ipAddress = head.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
  const userAgent = head.get("user-agent") ?? undefined;

  let booking;
  try {
    booking = await createBookingForSession({
      classSlug: slug,
      sessionId,
      name,
      email,
      phone: phone || undefined,
      ipAddress,
      userAgent,
    });
  } catch (err) {
    return {
      errors: {
        form: err instanceof Error ? err.message : "Could not start the booking.",
      },
    };
  }

  // Free class: no gateway.
  if (booking.amountCents === 0) {
    const providerReference = `FREE-${randomUUID()}`;
    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        provider: "free",
        providerReference,
        status: "PENDING",
        amountCents: 0,
        currency: booking.currency,
      },
    });
    await fulfillPayment({
      provider: "free",
      providerReference,
      status: "SUCCESS",
      amount: 0,
      currency: booking.currency,
      raw: { free: true },
    });
    redirect(`/bookings/${booking.accessToken}`);
  }

  const provider = getPaymentProvider(method);
  let redirectUrl: string | undefined;
  try {
    const result = await provider.initiatePayment({
      orderId: booking.id,
      orderNumber: booking.bookingNumber,
      amount: booking.amountCents / 100,
      currency: booking.currency,
      phone: phone || undefined,
      email,
      description: booking.class.title,
    });
    redirectUrl = result.redirectUrl;
    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        provider: provider.name,
        providerReference: result.providerReference,
        status: "PENDING",
        amountCents: booking.amountCents,
        currency: booking.currency,
      },
    });
    await prisma.booking.update({
      where: { id: booking.id },
      data: { status: "PAYMENT_INITIATED" },
    });
  } catch (err) {
    await prisma.booking.update({
      where: { id: booking.id },
      data: { status: "FAILED" },
    });
    return {
      errors: {
        form: err instanceof Error ? err.message : "Could not start payment.",
      },
    };
  }

  redirect(redirectUrl ?? `/bookings/${booking.accessToken}`);
}

export async function simulateBookingPayment(
  token: string,
  outcome: "SUCCESS" | "FAILED"
) {
  const provider = getPaymentProvider();
  if (provider.name !== "manual") {
    throw new Error("Simulation is only available with the dev payment provider.");
  }
  const booking = await prisma.booking.findFirst({
    where: { accessToken: token },
    include: { payments: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  const payment = booking?.payments[0];
  if (!booking || !payment) throw new Error("Booking not found.");

  const wh = await provider.handleWebhook({
    providerReference: payment.providerReference,
    status: outcome,
    amount: booking.amountCents / 100,
  });
  await fulfillPayment({
    provider: provider.name,
    providerReference: wh.providerReference,
    status: wh.status,
    amount: wh.amount,
    currency: wh.currency,
    raw: wh.raw,
  });
}
