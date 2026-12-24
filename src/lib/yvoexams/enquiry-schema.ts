import { z } from "zod";

export type EnquiryField = "name" | "email" | "exam" | "phone" | "consent" | "message";
export type EnquiryResult = { ok: true } | { ok: false; error: string; fieldErrors?: Partial<Record<EnquiryField, string>> };

const phone = z.string().trim().max(20).regex(/^\+?[\d\s().-]{7,20}$/).refine((p) => p.replace(/\D/g, "").length >= 7);

const enquirySchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().toLowerCase().email().max(200),
    exam: z.string().trim().min(2).max(120),
    interest: z.enum(["programme", "tutoring", "general"]),
    method: z.enum(["email", "whatsapp", "phone"]),
    phone: z.string().trim().max(20).optional(),
    message: z.string().trim().max(2000).optional(),
    consent: z.literal("on"),
    // Only our own /exams paths are kept; anything else is dropped, not rejected.
    sourcePath: z.string().max(200).regex(/^\/exams(\/[a-z0-9-]*)?$/).optional().catch(undefined),
  })
  .superRefine((d, ctx) => {
    if (d.method !== "email" && !phone.safeParse(d.phone ?? "").success) ctx.addIssue({ code: "custom", path: ["phone"], message: "phone" });
  });

export type EnquiryInput = z.infer<typeof enquirySchema>;

const FIELD_MESSAGES: Record<EnquiryField, string> = {
  name: "Please enter your full name.",
  email: "Please enter a valid email address.",
  exam: "Tell us which exam or discipline you are preparing for.",
  phone: "Enter a number with country code, e.g. +1 555 000 0000.",
  consent: "Please confirm we may contact you.",
  message: "Please keep your message under 2,000 characters.",
};

const KEYS = ["name", "email", "exam", "interest", "method", "phone", "message", "consent", "sourcePath"] as const;

/** Validate a submitted enquiry form. Empty strings count as missing. */
export function parseEnquiry(form: FormData): { ok: true; data: EnquiryInput } | Extract<EnquiryResult, { ok: false }> {
  const raw: Record<string, string | undefined> = {};
  for (const k of KEYS) {
    const v = form.get(k);
    raw[k] = typeof v === "string" && v.trim().length ? v : undefined;
  }
  const parsed = enquirySchema.safeParse(raw);
  if (parsed.success) return { ok: true, data: parsed.data };
  const fieldErrors: Partial<Record<EnquiryField, string>> = {};
  for (const issue of parsed.error.issues) {
    const k = issue.path[0];
    if (typeof k === "string" && k in FIELD_MESSAGES) fieldErrors[k as EnquiryField] = FIELD_MESSAGES[k as EnquiryField];
  }
  return { ok: false, error: "Please check the highlighted fields.", fieldErrors };
}

/** Honeypot: a hidden field that people never fill in. */
export const isBot = (form: FormData) => {
  const v = form.get("website");
  return typeof v === "string" && v.length > 0;
};
