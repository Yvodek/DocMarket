// YvoExams business settings. Values marked "approval" must not change without
// the owner's sign-off.

/** Approved programme pricing in USD (approval). */
export const PROGRAMME = { total: 400, deposit: 200, balance: 200 } as const;

/**
 * Only switch on when programme capacity is genuinely limited and the message is
 * accurate. Fake scarcity is a consumer-protection risk.
 */
export const INTAKE = { limited: false, message: "" } as const;

/**
 * Business WhatsApp number in international format, digits only (no +, spaces
 * or dashes). Set NEXT_PUBLIC_YVO_WHATSAPP_NUMBER in the host environment; while
 * it is empty the button explains that WhatsApp is not set up yet.
 */
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_YVO_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");

export const YVO_BRAND = {
  name: "Exams Help Centre",
  short: "EXAMS",
  sub: "HELP CENTRE",
  title: "Exams Help Centre | Proctored Exam Preparation Worldwide",
  description:
    "Preparation for proctored professional, academic and language exams worldwide: practice questions, mock exams, study plans, expert tutors and the Guaranteed Pass Programme.",
} as const;

/**
 * Search terms. "Proctored" is kept out of the visible brand but stays in page
 * metadata (titles, descriptions, keywords), because many students search for
 * help with proctored exams. Always framed as preparation.
 */
export const SEO_KEYWORDS = [
  "proctored exam preparation", "proctored exam help", "online proctored exam", "remote proctored exam",
  "exam preparation", "practice questions", "mock exams", "study plan", "exam tutor",
];

export function examKeywords(examName: string): string[] {
  return [
    `${examName} proctored exam`, `${examName} proctored exam help`, `${examName} exam preparation`,
    `${examName} practice questions`, `${examName} study guide`, ...SEO_KEYWORDS.slice(0, 4),
  ];
}

/** Shortens text to at most max characters at a word boundary. */
export function clip(text: string, max = 158): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "") + "…";
}

/**
 * Schools whose students are eligible to use our services. Shown by name only
 * (no logos), always with the non-affiliation notice. This is not a claim of
 * partnership, endorsement or current enrolment.
 */
export const INSTITUTIONS: string[] = [
  "Chamberlain University", "Western Governors University", "Arizona State University", "The Ohio State University",
  "University of Texas at Arlington", "University of Central Florida", "Rutgers University", "University of Michigan",
  "Purdue University", "Georgia Institute of Technology", "Texas A&M University", "University of Toronto",
  "McGill University", "University of Manchester", "King's College London", "University of Melbourne",
  "University of Sydney", "National University of Singapore",
];

export const INSTITUTIONS_NOTICE =
  "We are an independent service and are not affiliated with, endorsed by or partnered with any institution named here. Names show schools whose students are eligible to work with us.";
