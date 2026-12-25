"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { examPath, type Category, type Exam } from "@/lib/yvoexams/catalogue";

type ExamCard = Pick<Exam, "slug" | "name" | "field" | "note" | "tag">;

// Exams shown before "Show all".
const FIRST = 12;

function scrollToCatalogue() {
  const el = document.getElementById("catalogue");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

/**
 * The "What are you preparing for?" categories and the filterable catalogue.
 * Server-rendered with every exam card visible, so all exam pages are linked in
 * the initial HTML; filtering only happens after hydration.
 */
export function CatalogueExplorer({ categories, exams }: { categories: Category[]; exams: ExamCard[] }) {
  const [activeField, setActiveField] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const short = useMemo(() => Object.fromEntries(categories.map((c) => [c.name, c.short])), [categories]);

  useEffect(() => {
    const onFilter = (e: Event) => {
      const field = (e as CustomEvent<string>).detail;
      setActiveField(field);
      scrollToCatalogue();
    };
    window.addEventListener("yvo:filter", onFilter);
    return () => window.removeEventListener("yvo:filter", onFilter);
  }, []);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exams.filter(
      (e) => (activeField === "All" || e.field === activeField) && (!q || `${e.name} ${e.field} ${e.note}`.toLowerCase().includes(q)),
    );
  }, [exams, activeField, query]);
  const filtering = activeField !== "All" || query.trim() !== "";

  return (
    <>
      <section className="section" id="exams">
        <div className="wrap">
          <div className="section-head">
            <div><div className="eyebrow">Find your pathway</div><h2>What are you preparing for?</h2></div>
            <p>Explore examinations across professions, education systems and countries. Select a discipline to filter the exam catalogue.</p>
          </div>
          <div className="category-grid">
            {categories.map((c) => (
              <button
                key={c.name}
                type="button"
                className={`category${activeField === c.name ? " selected" : ""}`}
                aria-pressed={activeField === c.name}
                onClick={() => { setActiveField(activeField === c.name ? "All" : c.name); scrollToCatalogue(); }}
              >
                <span className="ico" aria-hidden="true">{c.icon}</span>
                <span className="cat-text"><h3>{c.name}</h3><p>{c.desc}</p></span>
                <small>{c.exams}</small>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt" id="catalogue">
        <div className="wrap">
          <div className="section-head">
            <div><div className="eyebrow">Browse the catalogue</div><h2>Popular exam pathways</h2></div>
            <p>A sample of the qualifications we plan to support. The full catalogue can expand by country, exam body, version and specialisation.</p>
          </div>
          <div className="toolbar">
            <div className="search"><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search an exam or qualification..." aria-label="Search exams" /></div>
            <select value={activeField} onChange={(e) => setActiveField(e.target.value)} aria-label="Filter by discipline">
              <option value="All">All disciplines</option>
              {categories.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div className="exam-grid" aria-live="polite">
            {list.length ? (
              list.map((e, i) => (
                // Rows past the first few are only hidden, so every exam page stays linked in the HTML.
                <Link key={e.slug} href={examPath(e)} className="exam exam-tile" hidden={!filtering && !all && i >= FIRST}>
                  <div className="exam-top"><span className="tag">{e.tag}</span><span className="field">{short[e.field] ?? e.field}</span></div>
                  <h3>{e.name}</h3>
                  <p>{e.note}</p>
                  <span className="exam-go" aria-hidden="true">→</span>
                </Link>
              ))
            ) : (
              <div className="empty">
                No featured exams match your search. Try another term or discipline — or{" "}
                <button type="button" className="btn secondary" data-enquire data-interest="general" data-exam={query} style={{ padding: "6px 12px", fontSize: 12 }}>ask an expert</button>.
              </div>
            )}
          </div>
          {!filtering && exams.length > FIRST ? (
            <button type="button" className="btn secondary pp-more" aria-expanded={all} onClick={() => setAll((a) => !a)}>
              {all ? "Show fewer" : `Show all ${exams.length} exams`}
            </button>
          ) : null}
        </div>
      </section>
    </>
  );
}
