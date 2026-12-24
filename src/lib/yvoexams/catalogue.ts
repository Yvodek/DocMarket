// YvoExams exam catalogue. Plain data, safe to import from server and client code.
//
// Slugs are part of public URLs (/exams/<slug>). Never change a published slug
// without adding a redirect.
//
// An exam page is indexed by search engines only once it has `content` with a
// named reviewer and a review date (see isIndexable). Until then the page exists
// for visitors but is noindex and stays out of the sitemap, so the site never
// publishes thin or unverified exam pages.

export const CATEGORY_NAMES = [
  "Healthcare & Nursing",
  "Engineering",
  "Law",
  "Finance & Accounting",
  "Business & Management",
  "Information Technology",
  "Academic",
  "Languages",
  "Professional Certifications",
] as const;
export type CategoryName = (typeof CATEGORY_NAMES)[number];

export type Category = {
  name: CategoryName;
  short: string;
  desc: string;
  exams: string;
  icon: string;
};

export type Exam = {
  slug: string;
  name: string;
  field: CategoryName;
  note: string;
  tag: string;
};

export const categories: Category[] = [
  { name: "Healthcare & Nursing", short: "Healthcare", desc: "Nursing, medicine, pharmacy and allied health", exams: "NCLEX · USMLE · PLAB · TEAS · HESI", icon: "✚" },
  { name: "Engineering", short: "Engineering", desc: "Professional licensing and technical disciplines", exams: "FE · PE · Civil · Electrical · Mechanical", icon: "⚙" },
  { name: "Law", short: "Law", desc: "Admissions, bar and professional legal qualifications", exams: "LSAT · US Bar · SQE · Law school", icon: "§" },
  { name: "Finance & Accounting", short: "Finance", desc: "Accounting, investment and financial credentials", exams: "CFA · CPA · CFP · Enrolled Agent · Series 7", icon: "▣" },
  { name: "Business & Management", short: "Business", desc: "Business school admissions and management credentials", exams: "GMAT · CBAP · Six Sigma", icon: "◆" },
  { name: "Information Technology", short: "Technology", desc: "IT, cloud, networking and cybersecurity", exams: "CompTIA · Cisco · AWS · Azure · CISSP", icon: "⌘" },
  { name: "Academic", short: "Academic", desc: "School-leaving, admissions and university exams", exams: "SAT · ACT · AP · GRE · A-levels · IB · GED", icon: "▤" },
  { name: "Languages", short: "Languages", desc: "International language proficiency tests", exams: "IELTS · TOEFL · PTE · OET · Duolingo", icon: "文" },
  { name: "Professional Certifications", short: "Certifications", desc: "Credentials across industries and occupations", exams: "PMP · SHRM · PRINCE2 · NCE · ASWB", icon: "✓" },
];

const H: CategoryName = "Healthcare & Nursing";

export const exams: Exam[] = [
  { slug: "nclex-rn", name: "NCLEX-RN", field: H, note: "Registered Nurse licensure", tag: "Popular" },
  { slug: "nclex-pn", name: "NCLEX-PN", field: H, note: "Practical Nurse licensure", tag: "Popular" },
  { slug: "ati-teas", name: "ATI TEAS (TEAS 7)", field: H, note: "Test of Essential Academic Skills for nursing and allied health programme admissions", tag: "Admissions" },
  { slug: "hesi-a2", name: "HESI A2", field: H, note: "Admission Assessment for nursing and health professions programmes", tag: "Admissions" },
  { slug: "hesi-exit-exam", name: "HESI Exit Exam", field: H, note: "Nursing programme exit assessment and readiness preparation", tag: "Nursing" },
  { slug: "nmc-cbt", name: "NMC CBT", field: H, note: "UK Nursing and Midwifery Council computer-based test", tag: "Licensing" },
  { slug: "usmle-step-1", name: "USMLE Step 1", field: H, note: "Foundational medical sciences examination", tag: "Medical" },
  { slug: "usmle-step-2-ck", name: "USMLE Step 2 CK", field: H, note: "Clinical knowledge examination for medical students and graduates", tag: "Medical" },
  { slug: "usmle-step-3", name: "USMLE Step 3", field: H, note: "Medical licensing examination focused on independent practice", tag: "Medical" },
  { slug: "amc-mcq", name: "AMC MCQ Examination", field: H, note: "Australian Medical Council assessment for international medical graduates", tag: "Medical" },
  { slug: "pance", name: "PANCE", field: H, note: "Physician Assistant National Certifying Examination", tag: "Certification" },
  { slug: "fnp-certification", name: "AANP / ANCC FNP", field: H, note: "Family Nurse Practitioner certification preparation", tag: "Nursing" },
  { slug: "cpnre", name: "CPNRE", field: H, note: "Canadian Practical Nurse Registration Examination", tag: "Licensing" },
  { slug: "rex-pn", name: "REx-PN", field: H, note: "Regulatory Exam – Practical Nurse, used in British Columbia and Ontario", tag: "Licensing" },
  { slug: "nclex-ngn-case-studies", name: "NCLEX-RN NGN Case Studies", field: H, note: "Next Generation NCLEX clinical judgement practice", tag: "Practice" },
  { slug: "naplex", name: "NAPLEX", field: H, note: "North American Pharmacist Licensure Examination", tag: "Pharmacy" },
  { slug: "mpje", name: "MPJE", field: H, note: "Multistate Pharmacy Jurisprudence Examination", tag: "Pharmacy" },
  { slug: "nbdhe", name: "NBDHE", field: H, note: "National Board Dental Hygiene Examination", tag: "Dental" },
  { slug: "inbde", name: "INBDE", field: H, note: "Integrated National Board Dental Examination", tag: "Dental" },
  { slug: "arrt-certification", name: "ARRT Certification", field: H, note: "Radiography and medical imaging certification examinations", tag: "Allied Health" },
  { slug: "ascp-boc", name: "ASCP Board of Certification", field: H, note: "Medical laboratory science and laboratory professional certification", tag: "Allied Health" },
  { slug: "nbcot", name: "OT / NBCOT Exam", field: H, note: "Occupational therapy certification examination", tag: "Allied Health" },
  { slug: "npte", name: "PT / NPTE", field: H, note: "National Physical Therapy Examination", tag: "Allied Health" },
  { slug: "mccqe-part-1", name: "MCCQE Part I", field: H, note: "Medical Council of Canada Qualifying Examination", tag: "Medical" },
  { slug: "usmle", name: "USMLE", field: H, note: "United States Medical Licensing Examination", tag: "Licensing" },
  { slug: "mcat", name: "MCAT", field: H, note: "Medical College Admission Test for US and Canadian medical schools", tag: "Admissions" },
  { slug: "ptce", name: "PTCE (PTCB CPhT)", field: H, note: "Pharmacy Technician Certification Exam", tag: "Pharmacy" },
  { slug: "ccrn-adult", name: "CCRN (Adult)", field: H, note: "AACN critical care nursing certification", tag: "Nursing" },
  { slug: "dat", name: "DAT", field: H, note: "Dental Admission Test for US dental schools", tag: "Admissions" },
  { slug: "cen", name: "CEN", field: H, note: "Certified Emergency Nurse certification (BCEN)", tag: "Nursing" },
  { slug: "cpc", name: "CPC (Medical Coding)", field: H, note: "AAPC Certified Professional Coder exam", tag: "Allied Health" },
  { slug: "cna", name: "CNA Exam", field: H, note: "Certified Nursing Assistant state competency exam", tag: "Nursing" },
  { slug: "plab", name: "PLAB", field: H, note: "UK medical licensing assessment", tag: "Licensing" },
  { slug: "fe-exam", name: "FE / EIT", field: "Engineering", note: "Fundamentals of Engineering", tag: "Licensing" },
  { slug: "pe-exam", name: "PE", field: "Engineering", note: "Professional Engineer licensure", tag: "Licensing" },
  { slug: "lsat", name: "LSAT", field: "Law", note: "Law school admission test", tag: "Admissions" },
  { slug: "us-bar-exam", name: "US Bar Exam", field: "Law", note: "Attorney licensure preparation", tag: "Professional" },
  { slug: "sqe", name: "SQE", field: "Law", note: "Solicitors Qualifying Examination", tag: "Professional" },
  { slug: "cfa", name: "CFA", field: "Finance & Accounting", note: "Investment management credential", tag: "Professional" },
  { slug: "acca", name: "ACCA", field: "Finance & Accounting", note: "Chartered accountancy qualification", tag: "Professional" },
  { slug: "cpa", name: "CPA", field: "Finance & Accounting", note: "Certified Public Accountant examination", tag: "Professional" },
  { slug: "cma", name: "CMA", field: "Finance & Accounting", note: "Certified Management Accountant", tag: "Professional" },
  { slug: "frm", name: "FRM", field: "Finance & Accounting", note: "Financial Risk Manager certification", tag: "Professional" },
  { slug: "series-7", name: "Series 7", field: "Finance & Accounting", note: "FINRA General Securities Representative exam", tag: "Licensing" },
  { slug: "cfp", name: "CFP (Certified Financial Planner)", field: "Finance & Accounting", note: "CFP Board certification exam for financial planners", tag: "Professional" },
  { slug: "enrolled-agent", name: "Enrolled Agent (SEE)", field: "Finance & Accounting", note: "IRS Special Enrollment Examination for tax practitioners", tag: "Licensing" },
  { slug: "gmat", name: "GMAT", field: "Business & Management", note: "Graduate business school admission test", tag: "Admissions" },
  { slug: "cbap", name: "CBAP", field: "Business & Management", note: "Certified Business Analysis Professional", tag: "Certification" },
  { slug: "six-sigma-green-belt", name: "Six Sigma Green Belt", field: "Business & Management", note: "Process improvement certification", tag: "Certification" },
  { slug: "comptia-a-plus", name: "CompTIA A+", field: "Information Technology", note: "Entry-level IT support certification", tag: "Certification" },
  { slug: "comptia-security-plus", name: "CompTIA Security+", field: "Information Technology", note: "Cybersecurity certification", tag: "Certification" },
  { slug: "cisco-ccna", name: "Cisco CCNA", field: "Information Technology", note: "Networking certification", tag: "Certification" },
  { slug: "aws-solutions-architect", name: "AWS Solutions Architect", field: "Information Technology", note: "Cloud architecture certification", tag: "Certification" },
  { slug: "azure-fundamentals", name: "Microsoft Azure Fundamentals", field: "Information Technology", note: "Cloud fundamentals certification", tag: "Certification" },
  { slug: "comptia-network-plus", name: "CompTIA Network+", field: "Information Technology", note: "Networking certification (N10-009)", tag: "Certification" },
  { slug: "cisa", name: "CISA", field: "Information Technology", note: "Certified Information Systems Auditor (ISACA)", tag: "Certification" },
  { slug: "aws-cloud-practitioner", name: "AWS Cloud Practitioner", field: "Information Technology", note: "Foundational AWS cloud certification (CLF-C02)", tag: "Certification" },
  { slug: "cissp", name: "CISSP", field: "Information Technology", note: "Advanced information security certification", tag: "Certification" },
  { slug: "sat", name: "SAT", field: "Academic", note: "College admission assessment", tag: "Admissions" },
  { slug: "act", name: "ACT", field: "Academic", note: "College readiness and admission test", tag: "Admissions" },
  { slug: "ap-exams", name: "AP Exams", field: "Academic", note: "Advanced Placement subject examinations", tag: "Academic" },
  { slug: "gre", name: "GRE", field: "Academic", note: "Graduate school admission test", tag: "Admissions" },
  { slug: "a-levels", name: "A-levels", field: "Academic", note: "Advanced Level qualifications", tag: "Academic" },
  { slug: "ib-diploma", name: "IB Diploma", field: "Academic", note: "International Baccalaureate examinations", tag: "Academic" },
  { slug: "ged", name: "GED", field: "Academic", note: "High school equivalency test", tag: "Academic" },
  { slug: "praxis-core", name: "Praxis Core", field: "Academic", note: "Academic skills tests for future teachers", tag: "Admissions" },
  { slug: "ielts-academic", name: "IELTS Academic", field: "Languages", note: "Academic English proficiency", tag: "International" },
  { slug: "toefl-ibt", name: "TOEFL iBT", field: "Languages", note: "English language proficiency", tag: "International" },
  { slug: "pte-academic", name: "PTE Academic", field: "Languages", note: "Computer-based English proficiency test", tag: "International" },
  { slug: "duolingo-english-test", name: "Duolingo English Test", field: "Languages", note: "Online English proficiency test for university admissions", tag: "International" },
  { slug: "celpip-general", name: "CELPIP-General", field: "Languages", note: "Canadian English test for permanent residence and citizenship", tag: "International" },
  { slug: "c1-advanced", name: "C1 Advanced (Cambridge)", field: "Languages", note: "Cambridge English qualification at CEFR level C1", tag: "English" },
  { slug: "oet", name: "OET Medicine & Nursing", field: "Languages", note: "Occupational English Test for healthcare professionals", tag: "Healthcare" },
  { slug: "nce", name: "NCE (Counseling)", field: "Professional Certifications", note: "National Counselor Examination for certification and licensure", tag: "Licensing" },
  { slug: "aswb", name: "ASWB Social Work Exams", field: "Professional Certifications", note: "Social work licensing exams (Bachelors, Masters, Clinical)", tag: "Licensing" },
  { slug: "pmp", name: "PMP", field: "Professional Certifications", note: "Project Management Professional", tag: "Certification" },
  { slug: "shrm-cp", name: "SHRM-CP", field: "Professional Certifications", note: "Human resources certification", tag: "Certification" },
  { slug: "prince2-foundation", name: "PRINCE2 Foundation", field: "Professional Certifications", note: "Project management methodology certification", tag: "Certification" },
];

export const serviceItems: [string, string][] = [
  ["Question bank", "Topic-based practice questions with explanations and learning objectives."],
  ["Timed mock exams", "Exam-style timed practice to build pacing and familiarity."],
  ["Answer rationales", "Understand why an answer is correct and why alternatives are not."],
  ["Personal study plan", "A structured revision schedule based on your exam date and available study time."],
  ["Flashcards & revision notes", "Focused recall tools for key concepts, definitions and formulas."],
  ["Performance analytics", "Track scores, identify weak areas and monitor improvement."],
  ["Book a tutor / expert", "Get one-to-one or group support from a tutor whose credentials and subject expertise are displayed."],
  ["Case studies & scenarios", "Apply knowledge to realistic exam-style situations where relevant."],
  ["Exam readiness review", "A guided review of strengths, gaps and next steps before your exam."],
];

export function getExam(slug: string): Exam | undefined {
  return exams.find((e) => e.slug === slug);
}

export function getCategory(name: CategoryName): Category {
  return categories.find((c) => c.name === name)!;
}


export const examPath = (exam: Pick<Exam, "slug">) => `/exams/${exam.slug}`;
