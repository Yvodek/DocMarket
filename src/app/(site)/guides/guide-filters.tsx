"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Search } from "lucide-react";

const inputCls =
  "h-10 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink outline-none focus:border-primary";

export function GuideFilters({
  sections, platforms, guideTypes,
  defaults,
}: {
  platforms:{id:string;name:string}[]; guideTypes:{id:string;name:string}[];
  sections: { slug: string; name: string }[];
  defaults: { platform:string;guideType:string;q: string; section: string; difficulty: string; paid: string; sort: string };
}) {
  const router = useRouter();
  const [, start] = useTransition();

  function apply(next: Partial<typeof defaults>) {
    const m = { ...defaults, ...next };
    const qs = new URLSearchParams();
    if(m.platform)qs.set("platform",m.platform);
    if(m.guideType)qs.set("guideType",m.guideType);
    if (m.q) qs.set("q", m.q);
    if (m.section) qs.set("section", m.section);
    if (m.difficulty) qs.set("difficulty", m.difficulty);
    if (m.paid) qs.set("paid", m.paid);
    if (m.sort && m.sort !== "newest") qs.set("sort", m.sort);
    start(() => router.push(`/guides${qs.toString() ? `?${qs}` : ""}`));
  }

  return (
    <form
      className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5"
      onSubmit={(e) => {
        e.preventDefault();
        const q = new FormData(e.currentTarget).get("q");
        apply({ q: typeof q === "string" ? q : "" });
      }}
    >
      <div className="relative sm:col-span-2 lg:col-span-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
        <input name="q" defaultValue={defaults.q} placeholder="Search guides…" className={`${inputCls} w-full pl-9`} />
      </div>
      <select value={defaults.platform} onChange={e=>apply({platform:e.target.value})} className={inputCls} aria-label="Platform"><option value="">All platforms</option>{platforms.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
      <select value={defaults.guideType} onChange={e=>apply({guideType:e.target.value})} className={inputCls} aria-label="Guide type"><option value="">All guide types</option>{guideTypes.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select>
      <select defaultValue={defaults.section} onChange={(e) => apply({ section: e.target.value })} className={inputCls} aria-label="Section">
        <option value="">All sections</option>
        {sections.map((s) => (
          <option key={s.slug} value={s.slug}>{s.name}</option>
        ))}
      </select>
      <select defaultValue={defaults.difficulty} onChange={(e) => apply({ difficulty: e.target.value })} className={inputCls} aria-label="Difficulty">
        <option value="">Any level</option>
        <option value="BEGINNER">Beginner</option>
        <option value="INTERMEDIATE">Intermediate</option>
        <option value="ADVANCED">Advanced</option>
      </select>
      <select defaultValue={defaults.paid} onChange={(e) => apply({ paid: e.target.value })} className={inputCls} aria-label="Free or paid">
        <option value="">Free &amp; paid</option>
        <option value="free">Free</option>
        <option value="paid">Paid</option>
      </select>
      <select defaultValue={defaults.sort} onChange={(e) => apply({ sort: e.target.value })} className={inputCls} aria-label="Sort">
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
        <option value="popular">Most viewed</option>
      </select>
      <button type="submit" className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-black">Search guides</button>
    </form>
  );
}
