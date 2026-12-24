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
import { naplex } from "./banks/naplex";
import { pance } from "./banks/pance";
import { pte } from "./banks/pte-academic";
import { cfa } from "./banks/cfa";
import { cpa } from "./banks/cpa";
import { npte } from "./banks/npte";
import { oet } from "./banks/oet";
import { frm } from "./banks/frm";
import { cma } from "./banks/cma";
import { mpje } from "./banks/mpje";
import { nbdhe } from "./banks/nbdhe";
import { inbde } from "./banks/inbde";
import { nbcot } from "./banks/nbcot";
import { arrt } from "./banks/arrt-certification";
import { cbap } from "./banks/cbap";
import { mccqe } from "./banks/mccqe";
import { amcMcq } from "./banks/amc-mcq";
import { fnp } from "./banks/fnp";
import { shrmCp } from "./banks/shrm-cp";
import { usBarExam } from "./banks/us-bar-exam";
import { nmcCbt } from "./banks/nmc-cbt";
import { apExams } from "./banks/ap-exams";
import { cpnre } from "./banks/cpnre";
import { acca } from "./banks/acca";
import { sixSigmaGreenBelt } from "./banks/six-sigma-green-belt";
import { aLevels } from "./banks/a-levels";
import { nclexNgnCaseStudies } from "./banks/nclex-ngn-case-studies";
import { rexPn } from "./banks/rex-pn";
import { usmle } from "./banks/usmle";
import { usmleStep1 } from "./banks/usmle-step-1";
import { usmleStep2Ck } from "./banks/usmle-step-2-ck";
import { usmleStep3 } from "./banks/usmle-step-3";
import { gmat } from "./banks/gmat";
import { cissp } from "./banks/cissp";
import { pmp } from "./banks/pmp";
import { prince2Foundation } from "./banks/prince2-foundation";
import { plab } from "./banks/plab";
import { sqe } from "./banks/sqe";
import { peExam } from "./banks/pe-exam";
import { ibDiploma } from "./banks/ib-diploma";
import { hesiA2 } from "./banks/hesi-a2";
import { hesiExitExam } from "./banks/hesi-exit-exam";
import { ascpBoc } from "./banks/ascp-boc";
import { mcat } from "./banks/mcat";
import { duolingoEnglishTest } from "./banks/duolingo-english-test";
import { comptiaNetworkPlus } from "./banks/comptia-network-plus";
import { ptce } from "./banks/ptce";
import { ged } from "./banks/ged";
import { praxisCore } from "./banks/praxis-core";
import { ccrnAdult } from "./banks/ccrn-adult";
import { celpipGeneral } from "./banks/celpip-general";
import { dat } from "./banks/dat";
import { cen } from "./banks/cen";
import { cisa } from "./banks/cisa";
import { series7 } from "./banks/series-7";
import { cpc } from "./banks/cpc";
import { cna } from "./banks/cna";
import { nce } from "./banks/nce";
import { aswb } from "./banks/aswb";
import { cfp } from "./banks/cfp";
import { enrolledAgent } from "./banks/enrolled-agent";
import { c1Advanced } from "./banks/c1-advanced";
import { awsCloudPractitioner } from "./banks/aws-cloud-practitioner";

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
  [naplex.examSlug]: naplex,
  [pance.examSlug]: pance,
  [pte.examSlug]: pte,
  [cfa.examSlug]: cfa,
  [cpa.examSlug]: cpa,
  [npte.examSlug]: npte,
  [oet.examSlug]: oet,
  [frm.examSlug]: frm,
  [cma.examSlug]: cma,
  [mpje.examSlug]: mpje,
  [nbdhe.examSlug]: nbdhe,
  [inbde.examSlug]: inbde,
  [nbcot.examSlug]: nbcot,
  [arrt.examSlug]: arrt,
  [cbap.examSlug]: cbap,
  [mccqe.examSlug]: mccqe,
  [amcMcq.examSlug]: amcMcq,
  [fnp.examSlug]: fnp,
  [shrmCp.examSlug]: shrmCp,
  [usBarExam.examSlug]: usBarExam,
  [nmcCbt.examSlug]: nmcCbt,
  [apExams.examSlug]: apExams,
  [cpnre.examSlug]: cpnre,
  [acca.examSlug]: acca,
  [sixSigmaGreenBelt.examSlug]: sixSigmaGreenBelt,
  [aLevels.examSlug]: aLevels,
  [nclexNgnCaseStudies.examSlug]: nclexNgnCaseStudies,
  [rexPn.examSlug]: rexPn,
  [usmle.examSlug]: usmle,
  [usmleStep1.examSlug]: usmleStep1,
  [usmleStep2Ck.examSlug]: usmleStep2Ck,
  [usmleStep3.examSlug]: usmleStep3,
  [gmat.examSlug]: gmat,
  [cissp.examSlug]: cissp,
  [pmp.examSlug]: pmp,
  [prince2Foundation.examSlug]: prince2Foundation,
  [plab.examSlug]: plab,
  [sqe.examSlug]: sqe,
  [peExam.examSlug]: peExam,
  [ibDiploma.examSlug]: ibDiploma,
  [hesiA2.examSlug]: hesiA2,
  [hesiExitExam.examSlug]: hesiExitExam,
  [ascpBoc.examSlug]: ascpBoc,
  [mcat.examSlug]: mcat,
  [duolingoEnglishTest.examSlug]: duolingoEnglishTest,
  [comptiaNetworkPlus.examSlug]: comptiaNetworkPlus,
  [ptce.examSlug]: ptce,
  [ged.examSlug]: ged,
  [praxisCore.examSlug]: praxisCore,
  [ccrnAdult.examSlug]: ccrnAdult,
  [celpipGeneral.examSlug]: celpipGeneral,
  [dat.examSlug]: dat,
  [cen.examSlug]: cen,
  [cisa.examSlug]: cisa,
  [series7.examSlug]: series7,
  [cpc.examSlug]: cpc,
  [cna.examSlug]: cna,
  [nce.examSlug]: nce,
  [aswb.examSlug]: aswb,
  [cfp.examSlug]: cfp,
  [enrolledAgent.examSlug]: enrolledAgent,
  [c1Advanced.examSlug]: c1Advanced,
  [awsCloudPractitioner.examSlug]: awsCloudPractitioner,
};

export const getBank = (slug: string): QuestionBank | undefined => banks[slug];
export const practicePath = (slug: string) => `/exams/${slug}/practice`;
