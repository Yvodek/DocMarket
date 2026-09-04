import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, XCircle, Clock, Video } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getPaymentProvider } from "@/lib/payments";
import { brand } from "@/lib/config/brand";
import { Container } from "@/components/ui/container";
import { StatusPoller, SimulatePanel } from "./booking-client";

export const metadata: Metadata = {
  title: "Your booking",
  robots: { index: false, follow: false },
};

function money(cents: number, currency: string) {
  return new Intl.NumberFormat(brand.locale, { style: "currency", currency }).format(cents / 100);
}

export default async function BookingPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const booking = await prisma.booking.findFirst({
    where: { accessToken: token },
    include: { class: true, session: true },
  });
  if (!booking) notFound();

  const provider = getPaymentProvider();
  const start = booking.session.startsAt.toLocaleString(brand.locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  if (booking.status === "PAID") {
    return (
      <Container className="flex max-w-lg flex-col items-center gap-6 py-16 text-center">
        <CheckCircle2 className="h-12 w-12 text-primary" />
        <div>
          <h1 className="text-2xl font-semibold text-ink">You&apos;re booked</h1>
          <p className="mt-1 text-ink-muted">Booking {booking.bookingNumber}</p>
        </div>
        <div className="w-full rounded-xl border border-border bg-surface p-5 text-left text-sm">
          <Row label="Class" value={booking.class.title} />
          <Row label="When" value={start} />
          <Row label="Paid" value={money(booking.amountCents, booking.currency)} />
          <Row label="Name" value={booking.name} />
        </div>
        {booking.session.meetingUrl ? (
          <a
            href={booking.session.meetingUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-black hover:bg-primary-hover"
          >
            <Video className="h-4 w-4" /> Join link
          </a>
        ) : (
          <p className="text-sm text-ink-subtle">
            The join link will be emailed to {booking.email} before the session.
          </p>
        )}
        <Link href="/classes" className="text-sm font-medium text-primary hover:underline">
          Browse more classes
        </Link>
      </Container>
    );
  }

  if (["FAILED", "CANCELLED", "EXPIRED"].includes(booking.status)) {
    return (
      <Container className="flex max-w-lg flex-col items-center gap-4 py-16 text-center">
        <XCircle className="h-12 w-12 text-danger" />
        <h1 className="text-2xl font-semibold text-ink">This booking didn&apos;t complete</h1>
        <p className="text-ink-muted">
          Booking {booking.bookingNumber} — no charge was made.
        </p>
        <Link
          href={`/classes/${booking.class.slug}/book`}
          className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-black"
        >
          Try again
        </Link>
      </Container>
    );
  }

  // PENDING / PAYMENT_INITIATED
  return (
    <Container className="flex max-w-lg flex-col items-center gap-6 py-16 text-center">
      {booking.status === "PAYMENT_INITIATED" && <StatusPoller token={token} />}
      <Clock className="h-12 w-12 animate-pulse text-primary" />
      <div>
        <h1 className="text-2xl font-semibold text-ink">
          {booking.status === "PAYMENT_INITIATED"
            ? "Waiting for payment…"
            : "Preparing your booking…"}
        </h1>
        <p className="mt-1 text-ink-muted">
          Booking {booking.bookingNumber} · {booking.class.title}
        </p>
      </div>
      {provider.name === "manual" && <SimulatePanel token={token} />}
    </Container>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-border py-2 last:border-0">
      <span className="text-ink-subtle">{label}</span>
      <span className="font-medium text-ink">{value}</span>
    </div>
  );
}
