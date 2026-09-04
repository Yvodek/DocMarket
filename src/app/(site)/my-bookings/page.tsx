import type { Metadata } from "next";
import Link from "next/link";
import { Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { readPurchaseLookupToken } from "@/lib/magic-link";
import { brand } from "@/lib/config/brand";
import { Container } from "@/components/ui/container";
import { BookingStatusBadge } from "@/components/admin/status-badge";
import { LookupForm } from "./lookup-form";

export const metadata: Metadata = {
  title: "My bookings",
  robots: { index: false, follow: false },
};

function money(cents: number, currency: string) {
  return new Intl.NumberFormat(brand.locale, { style: "currency", currency }).format(cents / 100);
}

export default async function MyBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string }>;
}) {
  const { t } = await searchParams;
  const email = t ? readPurchaseLookupToken(t) : null;

  if (!email) {
    return (
      <Container className="max-w-md py-16">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Package className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-semibold text-ink">Find my bookings</h1>
          <p className="text-sm text-ink-muted">
            No account needed — we&apos;ll email a secure link to your bookings.
          </p>
        </div>
        {t && (
          <p className="mb-4 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">
            That link has expired. Request a new one below.
          </p>
        )}
        <LookupForm />
      </Container>
    );
  }

  const bookings = await prisma.booking.findMany({
    where: { email, status: "PAID" },
    orderBy: { paidAt: "desc" },
    include: { class: true, session: true },
  });

  return (
    <Container className="max-w-2xl py-14">
      <h1 className="text-xl font-semibold text-ink">My bookings</h1>
      <p className="mt-1 text-sm text-ink-muted">{email}</p>

      {bookings.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-border bg-surface py-12 text-center text-sm text-ink-subtle">
          No bookings found for this email.
        </p>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {bookings.map((b) => (
            <div key={b.id} className="rounded-xl border border-border bg-surface p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm text-ink">{b.bookingNumber}</span>
                <BookingStatusBadge status={b.status} />
              </div>
              <p className="mt-2 font-medium text-ink">{b.class.title}</p>
              <p className="text-sm text-ink-subtle">
                {b.session.startsAt.toLocaleString(brand.locale, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}{" "}
                · {money(b.amountCents, b.currency)}
              </p>
              <Link
                href={`/bookings/${b.accessToken}`}
                className="mt-2 inline-block text-xs font-medium text-primary hover:underline"
              >
                Manage booking
              </Link>
            </div>
          ))}
        </div>
      )}
    </Container>
  );
}
