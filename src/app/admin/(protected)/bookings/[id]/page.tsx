import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentAdmin, adminCan, requireAdmin } from "@/lib/auth/current-admin";
import { prisma } from "@/lib/prisma";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { Card } from "@/components/admin/ui";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/admin/status-badge";
import { formatCents } from "@/lib/format";
import { BookingActions } from "./booking-actions";

export const metadata: Metadata = { title: "Booking" };

function dt(d: Date) {
  return d.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin("bookings.view");
  const { id } = await params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      class: { select: { title: true, slug: true } },
      session: { select: { startsAt: true, endsAt: true, meetingUrl: true, seats: true, seatsBooked: true, isCancelled: true } },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!booking) notFound();

  const admin = await getCurrentAdmin();
  const canManage = admin ? adminCan(admin, "bookings.manage") : false;

  return (
    <>
      <PageHeader
        title={booking.bookingNumber}
        description={booking.class.title}
        actions={
          <Link href="/admin/bookings" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> Bookings
          </Link>
        }
      />
      <PageBody className="mx-auto flex max-w-2xl flex-col gap-5">
        <Card className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Booking</h2>
            <BookingStatusBadge status={booking.status} />
          </div>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            <Row label="Attendee" value={booking.name} />
            <Row label="Email" value={booking.email} />
            <Row label="Phone" value={booking.phone ?? "—"} />
            <Row label="Amount" value={booking.amountCents === 0 ? "Free" : formatCents(booking.amountCents, booking.currency)} />
            <Row label="Class" value={<Link className="text-primary hover:underline" href={`/classes/${booking.class.slug}`}>{booking.class.title}</Link>} />
            <Row label="Session" value={dt(booking.session.startsAt) + (booking.session.isCancelled ? " (cancelled)" : "")} />
            <Row label="Seats" value={`${booking.session.seatsBooked} / ${booking.session.seats} booked`} />
            <Row label="Meeting link" value={booking.session.meetingUrl ?? "—"} />
            <Row label="Created" value={dt(booking.createdAt)} />
            <Row label="Paid at" value={booking.paidAt ? dt(booking.paidAt) : "—"} />
            {booking.expiresAt && booking.status !== "PAID" && (
              <Row label="Expires" value={dt(booking.expiresAt)} />
            )}
          </dl>
        </Card>

        {canManage && <BookingActions id={booking.id} status={booking.status} />}

        <Card className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-ink">Payments</h2>
          {booking.payments.length === 0 ? (
            <p className="text-sm text-ink-subtle">No payment attempts recorded.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-border text-sm">
              {booking.payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-ink">
                      {p.provider} · {formatCents(p.amountCents, p.currency)}
                    </p>
                    <p className="text-xs text-ink-subtle">
                      {p.providerReference} · {dt(p.createdAt)}
                    </p>
                  </div>
                  <PaymentStatusBadge status={p.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </PageBody>
    </>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col">
      <dt className="text-xs uppercase tracking-wide text-ink-subtle">{label}</dt>
      <dd className="text-ink">{value}</dd>
    </div>
  );
}
