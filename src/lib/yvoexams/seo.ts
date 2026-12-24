// Search helpers for YvoExams pages. Plain data and pure functions.
//
// Titles and descriptions use the words students actually search with ("passing
// score", "free practice questions", "answers with explanations", "proctored"),
// always describing preparation. We never target searches for someone to sit an
// exam for a candidate.

import type { Question } from "./learning/types";

/** Stand-alone articles that also go in the exam sitemap. */
export const HUB_PAGES = [
  { path: "/exams/online-proctored-exams", updated: "2026-12-24" },
  { path: "/exams/how-to-study-for-an-exam", updated: "2026-12-24" },
  { path: "/exams/failed-exam-retake-plan", updated: "2026-12-24" },
] as const;

export const guideTitle = (name: string) => `${name} Exam Guide: Passing Score, Format & Free Practice Questions`;
export const practiceTitle = (name: string) => `Free ${name} Practice Questions & Answers with Explanations`;

/** Plain text of a question's correct answer, for sample answers and structured data. */
export function answerText(q: Question): string {
  if (q.kind === "numeric") return `${q.answer}${q.unit ? ` ${q.unit}` : ""}`;
  const keys = q.kind === "multi" ? q.answer : [q.answer];
  return q.choices.filter((c) => keys.includes(c.id)).map((c) => c.text).join("; ");
}

/** A few questions spread across topics, shown as worked samples on the practice page. */
export function sampleQuestions(questions: Question[], count = 3): Question[] {
  const seen = new Set<string>();
  const picked: Question[] = [];
  for (const q of questions) {
    if (picked.length >= count) break;
    if (!seen.has(q.topic)) { seen.add(q.topic); picked.push(q); }
  }
  for (const q of questions) {
    if (picked.length >= count) break;
    if (!picked.includes(q)) picked.push(q);
  }
  return picked;
}

/** URL slug for an exam category, e.g. "Healthcare & Nursing" -> "healthcare-nursing". */
export const categorySlug = (name: string) => name.toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const categoryPath = (name: string) => `/exams/category/${categorySlug(name)}`;
