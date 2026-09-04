import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, BarChart2, Star, Check } from "lucide-react";
import { getClassBySlug } from "@/lib/content";
import { trackEvent } from "@/lib/analytics-track";
import { renderMarkdown } from "@/lib/markdown";
import { brand } from "@/lib/config/brand";
import { JsonLd, breadcrumbJsonLd, courseJsonLd } from "@/lib/seo/jsonld";
import { Container } from "@/components/ui/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

type Params = { slug: string };

function money(cents: number, currency: string) {
  return new Intl.NumberFormat(brand.locale, { style: "currency", currency }).format(cents / 100);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const c = await getClassBySlug(slug);
  if (!c) return {};
  return {
    title: c.seoTitle ?? `${c.title} — ${brand.name} classes`,
    description: c.seoDescription ?? c.description.slice(0, 155),
    alternates: { canonical: `/classes/${c.slug}` },
  };
}

export default async function ClassPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const c = await getClassBySlug(slug);
  if (!c) notFound();

  trackEvent({ type: "CLASS_VIEW", path: `/classes/${c.slug}`, entityType: "Class", entityId: c.id });

  const learn = (c.whatYouLearn ?? "")
    .split("\n")
    .map((s) => s.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
  const hasSessions = c.sessions.length > 0;

  const graph = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Classes", path: "/classes" },
      { name: c.title, path: `/classes/${c.slug}` },
    ]),
    courseJsonLd({
      title: c.title,
      description: c.seoDescription ?? c.description.slice(0, 300),
      path: `/classes/${c.slug}`,
      provider: c.instructor?.name,
      priceCents: c.priceCents,
      currency: c.currency,
      nextSessions: c.sessions.map((s) => ({ startsAt: s.startsAt, endsAt: s.endsAt })),
    }),
  ];

  return (
    <Container className="flex flex-col gap-8 py-12">
      <JsonLd data={graph} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Classes", href: "/classes" },
          { label: c.title },
        ]}
      />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-8">
          <header className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-ink-subtle">
              <span className="rounded-full bg-primary-soft px-2 py-0.5 font-medium text-primary">
                {c.category.replace(/_/g, " ").toLowerCase()}
              </span>
              <span className="flex items-center gap-1">
                <BarChart2 className="h-3.5 w-3.5" /> {c.level.toLowerCase()}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {c.durationMinutes} min
              </span>
              {c.ratingCount > 0 && (
                <span className="flex items-center gap-1 text-accent-hover">
                  <Star className="h-3.5 w-3.5 fill-current" /> {c.ratingAvg.toFixed(1)} ({c.ratingCount})
                </span>
              )}
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {c.title}
            </h1>
          </header>

          <div
            className="prose-guide max-w-none"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(c.description) }}
          />

          {learn.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-xl font-semibold text-ink">What you&apos;ll learn</h2>
              <ul className="flex flex-col gap-2">
                {learn.map((l, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-ink-muted">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {l}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {c.requirements && (
            <section className="flex flex-col gap-3">
              <h2 className="text-xl font-semibold text-ink">Requirements</h2>
              <div
                className="prose-guide max-w-none text-sm"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(c.requirements) }}
              />
            </section>
          )}

          {c.instructor && (
            <section className="rounded-xl border border-border bg-surface p-5">
              <h2 className="text-sm font-semibold text-ink">Instructor</h2>
              <p className="mt-1 font-medium text-ink">{c.instructor.name}</p>
              {c.instructor.expertise && (
                <p className="text-xs text-ink-subtle">{c.instructor.expertise}</p>
              )}
              {c.instructor.bio && (
                <p className="mt-2 text-sm text-ink-muted">{c.instructor.bio}</p>
              )}
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6">
            <p className="text-3xl font-semibold text-ink">
              {c.priceCents === 0 ? "Free" : money(c.priceCents, c.currency)}
            </p>
            {hasSessions ? (
              <>
                <p className="text-sm font-medium text-ink-muted">Upcoming sessions</p>
                <ul className="flex flex-col gap-2">
                  {c.sessions.slice(0, 4).map((s) => {
                    const full = s.seatsBooked >= s.seats;
                    return (
                      <li
                        key={s.id}
                        className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
                      >
                        <span className="text-ink">
                          {new Date(s.startsAt).toLocaleString(brand.locale, {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </span>
                        <span className={full ? "text-xs text-danger" : "text-xs text-ink-subtle"}>
                          {full ? "Full" : `${s.seats - s.seatsBooked} seats`}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <Link
                  href={`/classes/${c.slug}/book`}
                  className="mt-1 inline-flex h-11 items-center justify-center rounded-full bg-primary text-sm font-semibold text-black hover:bg-primary-hover"
                >
                  Book this class
                </Link>
                <p className="text-center text-xs text-ink-subtle">
                  No account required.
                </p>
              </>
            ) : (
              <p className="text-sm text-ink-subtle">
                No sessions scheduled right now. Check back soon.
              </p>
            )}
          </div>
        </aside>
      </div>
    </Container>
  );
}
