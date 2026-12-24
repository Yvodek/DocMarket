import { isCorrect, type Question, type QuestionBank, type Response } from "./types";

export type Mode = "tutor" | "timed" | "custom" | "diagnostic" | "weak";

export const MODES: { id: Mode; name: string; desc: string }[] = [
  { id: "tutor", name: "Tutor mode", desc: "Feedback and full rationale after every question. Untimed." },
  { id: "timed", name: "Timed practice", desc: "Exam-style pace with a countdown. Review everything at the end." },
  { id: "custom", name: "Custom set", desc: "Choose topics, difficulty and number of questions." },
  { id: "diagnostic", name: "Diagnostic", desc: "A balanced set across every topic to find your strengths and gaps." },
  { id: "weak", name: "Weak areas", desc: "Questions from the topics where your accuracy is lowest." },
];

export type SessionOptions = { mode: Mode; topics?: string[]; difficulty?: 1 | 2 | 3 | null; count?: number; weakTopics?: string[] };

/** Small seeded PRNG so sessions are reproducible in tests. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Pick questions for a session. Diagnostic takes one per topic first, then fills by topic weight. */
export function buildSession(bank: QuestionBank, opts: SessionOptions, seed = Date.now()): Question[] {
  const rand = rng(seed);
  let pool = bank.questions;
  if (opts.mode === "custom") {
    if (opts.topics?.length) pool = pool.filter((q) => opts.topics!.includes(q.topic));
    if (opts.difficulty) pool = pool.filter((q) => q.difficulty === opts.difficulty);
  }
  if (opts.mode === "weak" && opts.weakTopics?.length) pool = pool.filter((q) => opts.weakTopics!.includes(q.topic));
  const want = Math.max(1, Math.min(opts.count ?? pool.length, pool.length));

  if (opts.mode === "diagnostic") {
    const byTopic = new Map<string, Question[]>();
    for (const q of shuffle(pool, rand)) byTopic.set(q.topic, [...(byTopic.get(q.topic) ?? []), q]);
    const picked: Question[] = [];
    for (const t of bank.topics) { const q = byTopic.get(t.id)?.shift(); if (q) picked.push(q); }
    const rest = [...bank.topics].sort((a, b) => b.share - a.share).flatMap((t) => byTopic.get(t.id) ?? []);
    return [...picked, ...rest].slice(0, want);
  }
  return shuffle(pool, rand).slice(0, want);
}

export type Answer = { id: string; topic: string; correct: boolean; seconds: number };
export type Attempt = { at: string; mode: Mode; total: number; correct: number; seconds: number; answers: Answer[] };

export type TopicStat = { topic: string; name: string; answered: number; correct: number; accuracy: number | null; share: number };

export function grade(questions: Question[], responses: Record<string, Response>, seconds: Record<string, number>): Answer[] {
  return questions.map((q) => ({ id: q.id, topic: q.topic, correct: isCorrect(q, responses[q.id] ?? null), seconds: Math.round(seconds[q.id] ?? 0) }));
}

export function topicStats(bank: QuestionBank, attempts: Attempt[]): TopicStat[] {
  return bank.topics.map((t) => {
    const ans = attempts.flatMap((a) => a.answers).filter((a) => a.topic === t.id);
    const correct = ans.filter((a) => a.correct).length;
    return { topic: t.id, name: t.name, answered: ans.length, correct, accuracy: ans.length ? correct / ans.length : null, share: t.share };
  });
}

/** Weakest topics first; untested topics count as weak so they get practised. */
export function weakTopics(stats: TopicStat[], limit = 3): string[] {
  return [...stats]
    .sort((a, b) => (a.accuracy ?? -1) - (b.accuracy ?? -1) || b.share - a.share)
    .slice(0, limit)
    .map((s) => s.topic);
}

export type PlanWeek = { week: number; start: string; focus: string[]; tasks: string[] };

/**
 * A simple weekly plan from today to the exam date. Time is split by each topic's
 * share of the exam, boosted for weak or untested topics. The final week is review.
 */
export function studyPlan(stats: TopicStat[], today: Date, examDate: Date, hoursPerWeek: number): PlanWeek[] {
  // Whole days until the exam; a partial day does not add a week.
  const days = Math.floor((examDate.getTime() - today.getTime()) / 86_400_000);
  if (!Number.isFinite(days) || days < 1) return [];
  const weeks = Math.min(26, Math.max(1, Math.ceil(days / 7)));
  const score = (s: TopicStat) => s.share * (s.accuracy === null ? 1.5 : 1 + (1 - s.accuracy));
  const ranked = [...stats].sort((a, b) => score(b) - score(a));
  const total = ranked.reduce((n, s) => n + score(s), 0) || 1;
  const plan: PlanWeek[] = [];
  const studyWeeks = weeks > 1 ? weeks - 1 : 1;
  for (let w = 0; w < weeks; w++) {
    const start = new Date(today.getTime() + w * 7 * 86_400_000).toISOString().slice(0, 10);
    if (weeks > 1 && w === weeks - 1) {
      plan.push({ week: w + 1, start, focus: ["Final review"], tasks: ["Take a full timed practice set", "Review every missed question and its rationale", "Rest well the day before the exam"] });
      continue;
    }
    // Rotate through topics so heavy and weak topics come up more often.
    const perWeek = Math.max(1, Math.round(ranked.length / studyWeeks));
    const focus = Array.from({ length: Math.min(perWeek + 1, ranked.length) }, (_, i) => ranked[(w * perWeek + i) % ranked.length]);
    const tasks = focus.map((s) => `${s.name}: ${Math.max(1, Math.round((hoursPerWeek * score(s)) / total * (ranked.length / focus.length)))} h of study and topic practice`);
    if (w === 0) tasks.unshift("Take the diagnostic if you haven't yet");
    else tasks.push("Finish with a short weak-areas set");
    plan.push({ week: w + 1, start, focus: focus.map((s) => s.name), tasks });
  }
  return plan;
}

// ---- Device-local progress (no account yet) ----

export const PROGRESS_KEY = "yvo:progress:v1";
export type Progress = { exams: Record<string, { attempts: Attempt[]; examDate?: string; hoursPerWeek?: number }> };

export function readProgress(raw: string | null): Progress {
  try {
    const p = raw ? JSON.parse(raw) : null;
    if (p && typeof p === "object" && p.exams && typeof p.exams === "object") return p as Progress;
  } catch { /* corrupt storage falls through */ }
  return { exams: {} };
}

/** Keep the most recent 50 attempts per exam so storage stays small. */
export function addAttempt(p: Progress, slug: string, attempt: Attempt): Progress {
  const cur = p.exams[slug] ?? { attempts: [] };
  return { exams: { ...p.exams, [slug]: { ...cur, attempts: [...cur.attempts, attempt].slice(-50) } } };
}
