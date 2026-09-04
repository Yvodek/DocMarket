import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getClassBySlug } from "@/lib/content";
import { getPaymentMethods } from "@/lib/payments";
import { trackEvent } from "@/lib/analytics-track";
import { brand } from "@/lib/config/brand";
import { Container } from "@/components/ui/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { BookingForm } from "./booking-form";

export const metadata: Metadata = { title: "Book a class", robots: { index: false } };

function money(cents: number, currency: string) {
  return new Intl.NumberFormat(brand.locale, { style: "currency", currency }).format(cents / 100);
}

export default async function BookClassPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = await getClassBySlug(slug);
  if (!c || c.sessions.length === 0) notFound();

  trackEvent({ type: "BOOKING_START", entityType: "Class", entityId: c.id });

  return (
    <Container className="max-w-3xl py-12">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Classes", href: "/classes" },
          { label: c.title, href: `/classes/${c.slug}` },
          { label: "Book" },
        ]}
      />
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
        Book: {c.title}
      </h1>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_280px]">
        <BookingForm
          slug={c.slug}
          priceCents={c.priceCents}
          currency={c.currency}
          methods={getPaymentMethods()}
          sessions={c.sessions.map((s) => ({
            id: s.id,
            full: s.seatsBooked >= s.seats,
            label: new Date(s.startsAt).toLocaleString(brand.locale, {
              weekday: "long",
              month: "long",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            }),
          }))}
        />

        <aside className="h-fit rounded-xl border border-border bg-surface p-5 text-sm">
          <p className="font-medium text-ink">{c.title}</p>
          <p className="mt-1 text-ink-subtle">
            {c.durationMinutes} min · {c.level.toLowerCase()}
          </p>
          <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-base font-semibold text-ink">
            <span>Total</span>
            <span>{c.priceCents === 0 ? "Free" : money(c.priceCents, c.currency)}</span>
          </div>
        </aside>
      </div>
    </Container>
  );
}
