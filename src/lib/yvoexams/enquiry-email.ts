import "server-only";
import type { EmailMessage } from "@/lib/email/send-email";
import { YVO_BRAND } from "@/lib/yvoexams/config";

const INTEREST: Record<string, string> = {
  programme: "Guaranteed Pass Programme",
  tutoring: "Tutoring with a specialist",
  general: "Something else / not sure yet",
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
// Strip CR/LF so user input can't break the subject header.
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ");

/** Internal notification to the site contact address about a new enquiry. */
export function examEnquiryAdminEmail(e: {
  to: string;
  id: string;
  name: string;
  email: string;
  exam: string;
  interest: string;
  method: string;
  phone?: string;
  message?: string;
}): EmailMessage {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  const adminUrl = `${site}/admin/exam-enquiries`;
  const rows: [string, string][] = [
    ["Name", e.name],
    ["Email", e.email],
    ["Exam", e.exam],
    ["Interested in", INTEREST[e.interest] ?? e.interest],
    ["Contact by", e.method],
    ...(e.method !== "email" && e.phone ? ([["Phone", e.phone]] as [string, string][]) : []),
    ["Message", e.message || "—"],
    ["Reference", e.id],
  ];
  return {
    to: e.to,
    subject: oneLine(`New ${YVO_BRAND.name} enquiry: ${e.exam} (${e.name})`).slice(0, 200),
    text: [`New enquiry from the exams site.`, ``, ...rows.map(([k, v]) => `${k}: ${v}`), ``, `Review it: ${adminUrl}`].join("\n"),
    html: `<div style="font-family:sans-serif;max-width:560px;margin:0 auto"><h1 style="font-size:18px">New enquiry from the exams site</h1><table style="width:100%;font-size:14px;border-collapse:collapse">${rows
      .map(([k, v]) => `<tr><td style="color:#666;padding:4px 12px 4px 0;vertical-align:top">${esc(k)}</td><td style="padding:4px 0;white-space:pre-wrap">${esc(v)}</td></tr>`)
      .join("")}</table><p><a href="${esc(adminUrl)}">Open enquiries in the admin</a></p></div>`,
  };
}
