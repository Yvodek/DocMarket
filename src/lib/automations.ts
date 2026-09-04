import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email/send-email";
import { bookingReminderEmail } from "@/lib/email/templates";
import { brand } from "@/lib/config/brand";

const HOUR = 60 * 60 * 1000;

async function getSettings() {
  return (
    (await prisma.settings.findUnique({ where: { id: "default" } })) ?? {
      autoExpireStaleBookings: true,
      autoPublishScheduled: true,
    }
  );
}

function formatStart(d: Date): string {
  return d.toLocaleString(brand.locale, {
    weekday: "short",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Move never-paid bookings to EXPIRED once their hold window passes.
export async function runExpireStaleBookings(): Promise<number> {
  const s = await getSettings();
  if (!s.autoExpireStaleBookings) return 0;
  const res = await prisma.booking.updateMany({
    where: {
      status: { in: ["PENDING", "PAYMENT_INITIATED"] },
      expiresAt: { lt: new Date() },
      payments: { none: { status: "SUCCESS" } },
    },
    data: { status: "EXPIRED" },
  });
  return res.count;
}

// Publish guides whose scheduled time has arrived (spec section 18).
export async function runPublishScheduled(): Promise<number> {
  const s = await getSettings();
  if (!s.autoPublishScheduled) return 0;
  const now = new Date();
  const res = await prisma.guide.updateMany({
    where: {
      status: { in: ["DRAFT", "PENDING_REVIEW", "UNPUBLISHED"] },
      scheduledFor: { not: null, lte: now },
    },
    data: { status: "PUBLISHED", publishedAt: now },
  });
  return res.count;
}

// Send a reminder ~24h before a class session (once per booking).
export async function runClassReminders(): Promise<number> {
  const from = new Date(Date.now() + 23 * HOUR);
  const to = new Date(Date.now() + 25 * HOUR);

  const sessions = await prisma.classSession.findMany({
    where: { isCancelled: false, startsAt: { gte: from, lte: to } },
    include: {
      class: true,
      bookings: { where: { status: "PAID" } },
    },
  });

  let sent = 0;
  for (const session of sessions) {
    for (const booking of session.bookings) {
      const already = await prisma.notification.findFirst({
        where: { type: "class_reminder", relatedId: booking.id },
      });
      if (already) continue;
      await sendEmail(
        bookingReminderEmail({
          to: booking.email,
          name: booking.name,
          classTitle: session.class.title,
          startsAt: formatStart(session.startsAt),
          meetingUrl: session.meetingUrl,
        })
      ).catch((err) => console.error("[automation] reminder failed:", err));
      await prisma.notification.create({
        data: {
          type: "class_reminder",
          title: "Class reminder sent",
          message: `${session.class.title} — ${booking.email}`,
          relatedId: booking.id,
        },
      });
      sent++;
    }
  }
  return sent;
}

export async function runAllAutomations() {
  const [expired, published, reminders] = await Promise.all([
    runExpireStaleBookings(),
    runPublishScheduled(),
    runClassReminders(),
  ]);
  return { expired, published, reminders };
}
