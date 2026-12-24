// Question bank model shared by every exam. Formats cover the main ways exams
// ask questions: one best answer, select-all-that-apply, and calculated answers.

export type Choice = {
  id: string;
  text: string;
  /** Why this option is right or wrong. Required for every option. */
  why: string;
};

type QuestionBase = {
  /** Stable id, e.g. "nclex-rn-012". Never reuse an id for a different question. */
  id: string;
  /** Bumped when the question's meaning or answer changes. */
  version: number;
  topic: string;
  difficulty: 1 | 2 | 3;
  stem: string;
  /** Optional data shown with the stem (lab values, a table, a log excerpt). */
  exhibit?: { caption: string; rows: [string, string][] };
  /** Why the correct answer is correct: the core teaching point. */
  explanation: string;
  /** Step-by-step reasoning or worked solution. */
  steps?: string[];
  concept: string;
  objective: string;
  misconception?: string;
  /** All questions are original YvoExams practice items, never real exam content. */
  source: "original";
  review: "draft" | "expert-reviewed";
};

export type SingleQuestion = QuestionBase & { kind: "single"; choices: Choice[]; answer: string };
export type MultiQuestion = QuestionBase & { kind: "multi"; choices: Choice[]; answer: string[] };
export type NumericQuestion = QuestionBase & { kind: "numeric"; answer: number; tolerance: number; unit: string };
export type Question = SingleQuestion | MultiQuestion | NumericQuestion;

export type Topic = { id: string; name: string; /** Share of the real exam, e.g. "15–21%", where published. */ weight?: string; /** Midpoint used for planning (0–1). */ share: number };

export type QuestionBank = {
  examSlug: string;
  /** How the topics map to the official outline, shown to students. */
  outlineNote: string;
  topics: Topic[];
  /** Seconds per question in timed mode, based on the real exam's pace where known. */
  secondsPerQuestion: number;
  /** What the discipline-specific practice emphasises (shown on the setup screen). */
  approach: string;
  /** Minimum answer options per choice question, matching the real exam (default 4; CFA Level I uses 3). */
  minChoices?: number;
  questions: Question[];
};

export type Response = string | string[] | number | null;

/** Pure scoring used by the engine and tests. Multi-response is all-or-nothing here. */
export function isCorrect(q: Question, r: Response): boolean {
  if (r === null || r === undefined) return false;
  if (q.kind === "single") return r === q.answer;
  if (q.kind === "multi") {
    if (!Array.isArray(r)) return false;
    const a = [...q.answer].sort(), b = [...r].sort();
    return a.length === b.length && a.every((x, i) => x === b[i]);
  }
  return typeof r === "number" && Number.isFinite(r) && Math.abs(r - q.answer) <= q.tolerance;
}
