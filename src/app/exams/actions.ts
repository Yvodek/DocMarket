"use server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { getSiteSettings } from "@/lib/site-settings";
import { sendEmail } from "@/lib/email/send-email";
import { examEnquiryAdminEmail } from "@/lib/yvoexams/enquiry-email";
import { isBot, parseEnquiry, type EnquiryResult } from "@/lib/yvoexams/enquiry-schema";

/**
 * Public "Talk to an Expert" submission. Saves the enquiry (the source of truth,
 * visible in /admin/exam-enquiries) and then notifies the site contact address.
 * A notification failure never loses the enquiry.
 */
export async function submitExamEnquiry(form: FormData): Promise<EnquiryResult> {
  // Honeypot: real people never see or fill this field. Pretend success.
  if (isBot(form)) return { ok: true };

  const parsed = parseEnquiry(form);
  if (!parsed.ok) return parsed;
  const d = parsed.data;

  const head = await headers();
  const ip = head.get("x-nf-client-connection-ip") || head.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`yvo-enquiry:${ip}`, 5, 60 * 60 * 1000).ok) {
    return { ok: false, error: "You've sent several enquiries in a short time. Please wait a while and try again." };
  }

  let id: string;
  try {
    const saved = await prisma.$transaction(async (tx) => {
      // Serialise per email across serverless instances, then cap per hour.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${"yvo:" + d.email}))`;
      const recent = await tx.examEnquiry.count({ where: { email: d.email, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } } });
      if (recent >= 3) return null;
      return tx.examEnquiry.create({
        data: {
          name: d.name,
          email: d.email,
          exam: d.exam,
          interest: d.interest,
          contactMethod: d.method,
          phone: d.method === "email" ? null : d.phone ?? null,
          message: d.message || null,
          sourcePath: d.sourcePath ?? null,
          consentAt: new Date(),
        },
        select: { id: true },
      });
    });
    if (!saved) return { ok: false, error: "We already have your recent enquiries. An expert will be in touch, so there's no need to send another." };
    id = saved.id;
  } catch (e) {
    console.error("[yvoexams] enquiry save failed", e instanceof Error ? e.message : e);
    return { ok: false, error: "We couldn't send your enquiry just now. Please try again in a few minutes." };
  }

  try {
    const { contactEmail } = await getSiteSettings();
    if (contactEmail) await sendEmail(examEnquiryAdminEmail({ to: contactEmail, id, ...d }));
  } catch (e) {
    console.error("[yvoexams] enquiry notification failed", id, e instanceof Error ? e.message : e);
  }
  return { ok: true };
}
