import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email/send-email";
import {
  bookingConfirmedEmail,
  bookingPaymentFailedEmail,
} from "@/lib/email/templates";
import { brand } from "@/lib/config/brand";

export type FulfillmentOutcome =
  | { result: "already-processed" }
  | { result: "payment-not-found" }
  | { result: "amount-mismatch" }
  | { result: "marked-paid"; bookingNumber: string }
  | { result: "marked-failed"; bookingNumber: string };

function formatStart(d: Date): string {
  return d.toLocaleString(brand.locale, {
    weekday: "short",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * The one and only place a booking is marked PAID (spec section 15). Both
 * real payment webhooks and the dev "simulate" action call this with the
 * same shape, so there is exactly one code path that confirms a booking
 * and reserves a seat - never a client-side "success" state. Idempotent:
 * a Payment already in a terminal state short-circuits.
 */
export async function fulfillPayment({
  provider,
  providerReference,
  status,
  amount,
  currency,
  raw,
}: {
  provider: string;
  providerReference: string;
  status: "SUCCESS" | "FAILED";
  amount?: number;
  currency?: string;
  raw: unknown;
}): Promise<FulfillmentOutcome> {
  const payment = await prisma.payment.findUnique({
    where: { provider_providerReference: { provider, providerReference } },
    include: { booking: { include: { class: true, session: true } } },
  });
  if (!payment) return { result: "payment-not-found" };
  if (payment.status === "SUCCESS" || payment.status === "FAILED") {
    return { result: "already-processed" };
  }

  const booking = payment.booking;
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const manageUrl = `${base}/bookings/${booking.accessToken}`;

  if (status === "SUCCESS") {
    if (
      amount !== undefined &&
      Math.round(booking.amountCents / 100) !== Math.round(amount)
    ) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED", rawPayload: raw as object, verifiedAt: new Date() },
      });
      return { result: "amount-mismatch" };
    }
    void currency;

    await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: { status: "SUCCESS", verifiedAt: new Date(), rawPayload: raw as object },
      });
      await tx.booking.update({
        where: { id: booking.id },
        data: { status: "PAID", paidAt: new Date() },
      });
      // Reserve the seat atomically (can't push past capacity).
      await tx.classSession.updateMany({
        where: { id: booking.sessionId, seatsBooked: { lt: booking.session.seats } },
        data: { seatsBooked: { increment: 1 } },
      });
    });

    await sendEmail(
      bookingConfirmedEmail({
        to: booking.email,
        name: booking.name,
        bookingNumber: booking.bookingNumber,
        classTitle: booking.class.title,
        startsAt: formatStart(booking.session.startsAt),
        amountCents: booking.amountCents,
        currency: booking.currency,
        meetingUrl: booking.session.meetingUrl,
        manageUrl,
      })
    ).catch((err) => console.error("[email] booking confirmation failed:", err));

    return { result: "marked-paid", bookingNumber: booking.bookingNumber };
  }

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: { status: "FAILED", rawPayload: raw as object, verifiedAt: new Date() },
    }),
    prisma.booking.update({ where: { id: booking.id }, data: { status: "FAILED" } }),
  ]);

  await sendEmail(
    bookingPaymentFailedEmail({
      to: booking.email,
      name: booking.name,
      classTitle: booking.class.title,
      retryUrl: `${base}/classes/${booking.class.slug}`,
    })
  ).catch((err) => console.error("[email] booking failed email failed:", err));

  return { result: "marked-failed", bookingNumber: booking.bookingNumber };
}
