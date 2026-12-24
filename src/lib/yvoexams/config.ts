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
