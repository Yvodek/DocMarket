import type { QuestionBank } from "./types";
import { nclexRn } from "./banks/nclex-rn";
import { feExam } from "./banks/fe-exam";
import { securityPlus } from "./banks/comptia-security-plus";

/** Exams with a live practice bank. Add a bank here to switch practice on for an exam. */
export const banks: Record<string, QuestionBank> = {
  [nclexRn.examSlug]: nclexRn,
  [feExam.examSlug]: feExam,
  [securityPlus.examSlug]: securityPlus,
};

export const getBank = (slug: string): QuestionBank | undefined => banks[slug];
export const practicePath = (slug: string) => `/exams/${slug}/practice`;
