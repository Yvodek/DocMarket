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
  name: "Proctored Exams Help Centre",
  short: "PROCTORED EXAMS",
  sub: "HELP CENTRE",
  title: "Proctored Exams Help Centre | Global Exam Preparation",
  description:
    "Exam preparation for professional, academic and language exams worldwide: practice questions, mock exams, study plans, expert tutors and the Guaranteed Pass Programme.",
} as const;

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
