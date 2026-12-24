import type { QuestionBank } from "./types";
import { nclexRn } from "./banks/nclex-rn";
import { feExam } from "./banks/fe-exam";
import { securityPlus } from "./banks/comptia-security-plus";
import { nclexPn } from "./banks/nclex-pn";
import { atiTeas } from "./banks/ati-teas";
import { aPlus } from "./banks/comptia-a-plus";
import { azureFundamentals } from "./banks/azure-fundamentals";
import { awsSaa } from "./banks/aws-solutions-architect";
import { gre } from "./banks/gre";
import { ccna } from "./banks/cisco-ccna";
import { toefl } from "./banks/toefl-ibt";
import { ielts } from "./banks/ielts-academic";
import { sat } from "./banks/sat";
import { act } from "./banks/act";
import { lsat } from "./banks/lsat";

/** Exams with a live practice bank. Add a bank here to switch practice on for an exam. */
export const banks: Record<string, QuestionBank> = {
  [nclexRn.examSlug]: nclexRn,
  [feExam.examSlug]: feExam,
  [securityPlus.examSlug]: securityPlus,
  [nclexPn.examSlug]: nclexPn,
  [atiTeas.examSlug]: atiTeas,
  [aPlus.examSlug]: aPlus,
  [azureFundamentals.examSlug]: azureFundamentals,
  [awsSaa.examSlug]: awsSaa,
  [gre.examSlug]: gre,
  [ccna.examSlug]: ccna,
  [toefl.examSlug]: toefl,
  [ielts.examSlug]: ielts,
  [sat.examSlug]: sat,
  [act.examSlug]: act,
  [lsat.examSlug]: lsat,
};

export const getBank = (slug: string): QuestionBank | undefined => banks[slug];
export const practicePath = (slug: string) => `/exams/${slug}/practice`;
