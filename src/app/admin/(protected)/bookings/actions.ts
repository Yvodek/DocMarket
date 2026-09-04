"use server";

import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth/current-admin";
import { logActivity } from "@/lib/admin/audit";
import { toUserMessage, UserFacingError } from "@/lib/admin/errors";
import { actionError, actionOk, type ActionResult } from "@/lib/admin/form";
import { sendEmail } from "@/lib/email/send-email";
import { bookingConfirmedEmail } from "@/lib/email/templates";
import { getProviderByName } from "@/lib/payments";

function manageUrl(accessToken: string) {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  return `${base}/bookings/${accessToken}`;
}

function formatStart(d: Date) {
  return d.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

async function loadBooking(id: string) {
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      class: { select: { title: true } },
      session: { select: { id: true, startsAt: true, meetingUrl: true, seats: true } },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!booking) throw new UserFacingError("Booking not found.");
  return booking;
}

async function releaseSeat(sessionId: string) {
  await prisma.classSession.updateMany({
    where: { id: sessionId, seatsBooked: { gt: 0 } },
    data: { seatsBooked: { decrement: 1 } },
  });
}

export async function resendConfirmation(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("bookings.manage");
  try {
    const b = await loadBooking(id);
    if (b.status !== "PAID") {
      throw new UserFacingError("Only paid bookings have a confirmation to resend.");
    }
    await sendEmail(
      bookingConfirmedEmail({
        to: b.email,
        name: b.name,
        bookingNumber: b.bookingNumber,
        classTitle: b.class.title,
        startsAt: formatStart(b.session.startsAt),
        amountCents: b.amountCents,
        currency: b.currency,
        meetingUrl: b.session.meetingUrl,
        manageUrl: manageUrl(b.accessToken),
      })
    );
    await logActivity({
      adminId: admin.id,
      action: "booking.resend_confirmation",
      entityType: "Booking",
      entityId: id,
      metadata: { bookingNumber: b.bookingNumber },
    });
    return actionOk(`Confirmation re-sent to ${b.email}.`);
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function markBookingPaid(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("bookings.manage");
  try {
    const b = await loadBooking(id);
    if (b.status === "PAID") return actionOk("Booking is already paid.");
    if (b.status === "REFUNDED") throw new UserFacingError("This booking was refunded.");

    await prisma.$transaction(async (tx) => {
      await tx.booking.update({
        where: { id },
        data: { status: "PAID", paidAt: new Date() },
      });
      await tx.classSession.updateMany({
        where: { id: b.session.id, seatsBooked: { lt: b.session.seats } },
        data: { seatsBooked: { increment: 1 } },
      });
      await tx.payment.create({
        data: {
          bookingId: id,
          provider: "manual",
          providerReference: `manual-${b.bookingNumber}`,
          status: "SUCCESS",
          amountCents: b.amountCents,
          currency: b.currency,
          verifiedAt: new Date(),
        },
      });
    });

    await sendEmail(
      bookingConfirmedEmail({
        to: b.email,
        name: b.name,
        bookingNumber: b.bookingNumber,
        classTitle: b.class.title,
        startsAt: formatStart(b.session.startsAt),
        amountCents: b.amountCents,
        currency: b.currency,
        meetingUrl: b.session.meetingUrl,
        manageUrl: manageUrl(b.accessToken),
      })
    ).catch((e) => console.error("[email] manual confirmation failed:", e));

    await logActivity({
      adminId: admin.id,
      action: "booking.mark_paid",
      entityType: "Booking",
      entityId: id,
      metadata: { bookingNumber: b.bookingNumber },
    });
    return actionOk("Booking marked as paid.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function cancelBooking(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("bookings.manage");
  try {
    const b = await loadBooking(id);
    if (b.status === "CANCELLED") return actionOk("Booking is already cancelled.");
    const wasHoldingSeat = b.status === "PAID" || b.status === "PAYMENT_INITIATED";

    await prisma.booking.update({ where: { id }, data: { status: "CANCELLED" } });
    if (b.status === "PAID") await releaseSeat(b.session.id);

    await logActivity({
      adminId: admin.id,
      action: "booking.cancel",
      entityType: "Booking",
      entityId: id,
      metadata: { bookingNumber: b.bookingNumber, wasHoldingSeat },
    });
    return actionOk("Booking cancelled.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function refundBooking(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("bookings.manage");
  try {
    const b = await loadBooking(id);
    if (b.status === "REFUNDED") return actionOk("Booking is already refunded.");
    if (b.status !== "PAID") {
      throw new UserFacingError("Only paid bookings can be refunded.");
    }

    const paid = b.payments.find((p) => p.status === "SUCCESS");
    let providerNote = "recorded (no automatic gateway refund)";
    if (paid && paid.provider !== "manual") {
      try {
        const provider = getProviderByName(paid.provider);
        await provider.refundPayment(paid.providerReference, paid.amountCents / 100);
        providerNote = `refunded via ${paid.provider}`;
      } catch (e) {
        console.error("[booking] provider refund failed:", e);
        providerNote = `gateway refund failed — refund ${paid.provider} manually`;
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.booking.update({ where: { id }, data: { status: "REFUNDED" } });
      if (paid) {
        await tx.payment.update({ where: { id: paid.id }, data: { status: "REFUNDED" } });
      }
    });
    await releaseSeat(b.session.id);

    await logActivity({
      adminId: admin.id,
      action: "booking.refund",
      entityType: "Booking",
      entityId: id,
      metadata: { bookingNumber: b.bookingNumber, providerNote },
    });
    return actionOk(`Booking refunded — ${providerNote}.`);
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}
