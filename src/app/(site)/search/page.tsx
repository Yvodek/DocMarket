import type { Metadata } from "next";
import Link from "next/link";
import { after } from "next/server";
import { globalSearch } from "@/lib/content";
import { trackEvent } from "@/lib/analytics-track";
import { sectionPath } from "@/lib/sections";
import { brand } from "@/lib/config/brand";
import { Container } from "@/components/ui/container";
import { SearchBar } from "@/components/layout/search-bar";

export const metadata: Metadata = { title: `Search — ${brand.name}` };

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = (one((await searchParams).q) ?? "").trim();
  const r = q ? await globalSearch(q) : null;
  const totalResults = r
    ? r.guides.length + r.platforms.length + r.classes.length + r.resources.length + r.sections.length
    : 0;

  if (q) {
    trackEvent({ type: "SEARCH", query: q, path: "/search" });
    after(() => Promise.resolve());
  }

  return (
    <Container className="max-w-3xl py-12">
      <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
        Search
      </h1>
      <div className="mt-4">
        <SearchBar size="lg" defaultValue={q} autoFocus />
      </div>

      {!q ? (
        <p className="mt-10 text-sm text-ink-subtle">
          Try “Outlier”, “FAFSA application”, “KYC verification” or “escrow”.
        </p>
      ) : totalResults === 0 ? (
        <p className="mt-10 text-sm text-ink-subtle">
          No results for “{q}”. Try different keywords.
        </p>
      ) : (
        <div className="mt-10 flex flex-col gap-8">
          {r!.sections.length > 0 && (
            <Group title="Sections">
              {r!.sections.map((s) => (
                <Item key={s.id} href={sectionPath(s.slug)} title={s.name} sub={s.tagline ?? s.description} />
              ))}
            </Group>
          )}
          {r!.platforms.length > 0 && (
            <Group title="Platforms">
              {r!.platforms.map((p) => (
                <Item
                  key={p.id}
                  href={`/${p.section.slug}/${p.slug}`}
                  title={p.name}
                  sub={p.tagline}
                />
              ))}
            </Group>
          )}
          {r!.guides.length > 0 && (
            <Group title="Guides">
              {r!.guides.map((g) => (
                <Item
                  key={g.id}
                  href={`/guides/${g.slug}`}
                  title={g.title}
                  sub={`${g.section.name} · ${g.shortDescription ?? ""}`}
                />
              ))}
            </Group>
          )}
          {r!.classes.length > 0 && (
            <Group title="Classes">
              {r!.classes.map((c) => (
                <Item key={c.id} href={`/classes/${c.slug}`} title={c.title} sub={c.description} />
              ))}
            </Group>
          )}
          {r!.resources.length > 0 && (
            <Group title="Resources">
              {r!.resources.map((res) => (
                <Item key={res.id} href={`/r/${res.slug}`} title={res.name} sub={res.description} />
              ))}
            </Group>
          )}
        </div>
      )}
    </Container>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
        {title}
      </h2>
      <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-surface">
        {children}
      </ul>
    </section>
  );
}

function Item({ href, title, sub }: { href: string; title: string; sub?: string | null }) {
  return (
    <li>
      <Link href={href} className="block px-4 py-3 hover:bg-white/[.03]">
        <p className="text-sm font-medium text-ink">{title}</p>
        {sub && <p className="mt-0.5 line-clamp-1 text-xs text-ink-subtle">{sub}</p>}
      </Link>
    </li>
  );
}
