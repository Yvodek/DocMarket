"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type PracticeItem = { slug: string; name: string; field: string; short: string; icon: string; count: number; href: string };
type Field = { name: string; short: string; icon: string };

// Every exam link is rendered on the server (rows past the first few are only
// hidden), so search engines still reach each practice page.
const FIRST = 12;

export function PracticePicker({ items, fields }: { items: PracticeItem[]; fields: Field[] }) {
  const [field, setField] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);

  const q = query.trim().toLowerCase();
  const matches = useMemo(
    () => items.map((it) => (!field || it.field === field) && (!q || it.name.toLowerCase().includes(q) || it.short.toLowerCase().includes(q))),
    [items, field, q],
  );
  const filtering = field !== null || q !== "";
  const total = matches.filter(Boolean).length;
  let shown = 0;

  return (
    <div className="pp">
      <div className="pp-head">
        <div>
          <b>Choose your exam</b>
          <small>{filtering ? `${total} ${total === 1 ? "exam" : "exams"} found` : `${items.length} exams with free practice`}</small>
        </div>
        <label className="pp-search">
          <span className="sr-only">Search practice exams</span>
          <input type="search" placeholder="Search, e.g. NCLEX" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      <div className="pp-chips" role="group" aria-label="Filter by field">
        <button type="button" className={field === null ? "on" : undefined} aria-pressed={field === null} onClick={() => setField(null)}>All</button>
        {fields.map((f) => (
          <button key={f.name} type="button" className={field === f.name ? "on" : undefined} aria-pressed={field === f.name} onClick={() => setField(field === f.name ? null : f.name)}>
            <span aria-hidden="true">{f.icon}</span> {f.short}
          </button>
        ))}
      </div>

      <ul className="pp-list">
        {items.map((it, i) => {
          const visible = matches[i] && (filtering || all || shown < FIRST);
          if (matches[i]) shown++;
          return (
            <li key={it.slug} hidden={!visible}>
              <Link href={it.href}>
                <span className="pp-ico" aria-hidden="true">{it.icon}</span>
                <span className="pp-name"><b>{it.name}</b><small>{it.short} · {it.count} questions</small></span>
                <span className="pp-go" aria-hidden="true">→</span>
              </Link>
            </li>
          );
        })}
      </ul>
      {total === 0 ? <p className="pp-empty">No exam matches “{query}”. Try another name, or <a href="#exams">browse every exam</a>.</p> : null}

      {!filtering && items.length > FIRST ? (
        <button type="button" className="btn secondary pp-more" aria-expanded={all} onClick={() => setAll((a) => !a)}>
          {all ? "Show fewer" : `Show all ${items.length} exams`}
        </button>
      ) : null}
    </div>
  );
}
