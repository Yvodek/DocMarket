import Link from "next/link";
import { requireAdmin } from "@/lib/auth/current-admin";
import { roleCan } from "@/lib/auth/roles";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/admin/ui";
import { PageBody, PageHeader } from "@/components/admin/page-header";
import { ExamEnquiryForm } from "@/components/admin/exam-enquiry-form";
import type { ExamEnquiryStatus } from "@/generated/prisma/client";

const STATUSES: ExamEnquiryStatus[] = ["NEW", "CONTACTED", "CLOSED", "SPAM"];
const INTEREST: Record<string, string> = { programme: "Guaranteed Pass Programme", tutoring: "Tutoring", general: "General" };
const PER_PAGE = 30;

export default async function Page({ searchParams }: PageProps<"/admin/exam-enquiries">) {
  const admin = await requireAdmin("bookings.view");
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === sp.status);
  const page = Math.max(1, Math.min(10000, Math.floor(Number(sp.page) || 1)));
  const where = status ? { status } : {};
  const [rows, counts] = await Promise.all([
    prisma.examEnquiry.findMany({ where, orderBy: { createdAt: "desc" }, take: PER_PAGE, skip: (page - 1) * PER_PAGE }),
    prisma.examEnquiry.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count = (s: ExamEnquiryStatus) => counts.find((c) => c.status === s)?._count._all ?? 0;
  const canManage = roleCan(admin.role, "bookings.manage");
  const href = (p: { status?: string; page?: number }) => {
    const q = new URLSearchParams();
    if (p.status) q.set("status", p.status);
    if (p.page && p.page > 1) q.set("page", String(p.page));
    const s = q.toString();
    return s ? `?${s}` : "?";
  };

  return (
    <>
      <PageHeader title="Exam enquiries" description="“Talk to an Expert” requests from the exams site (/exams). Contains personal data: use it only to reply." />
      <PageBody className="space-y-6">
        <nav className="flex flex-wrap gap-4 text-sm" aria-label="Filter by status">
          <Link href={href({})} className={!status ? "font-semibold underline" : ""}>All</Link>
          {STATUSES.map((s) => (
            <Link key={s} href={href({ status: s })} className={status === s ? "font-semibold underline" : ""}>
              {s.charAt(0) + s.slice(1).toLowerCase()} ({count(s)})
            </Link>
          ))}
        </nav>
        {!rows.length && <p>No enquiries{status ? " with this status" : " yet"}.</p>}
        <div className="grid gap-4 lg:grid-cols-2">
          {rows.map((e) => (
            <Card key={e.id} className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-semibold">{e.exam}</h2>
                <span className="text-xs text-ink-muted">{e.status}</span>
              </div>
              <p className="text-sm text-ink-muted">{e.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC · {INTEREST[e.interest] ?? e.interest}</p>
              <p>{e.name} · <a className="underline" href={`mailto:${e.email}`}>{e.email}</a></p>
              <p className="text-sm">Prefers: {e.contactMethod}{e.phone ? ` · ${e.phone}` : ""}</p>
              {e.message && <p className="whitespace-pre-wrap break-words text-sm">{e.message}</p>}
              {e.sourcePath && <p className="text-xs text-ink-subtle">Sent from {e.sourcePath}</p>}
              {canManage ? <ExamEnquiryForm id={e.id} status={e.status} adminNote={e.adminNote} /> : e.adminNote && <p className="text-sm">Note: {e.adminNote}</p>}
            </Card>
          ))}
        </div>
        <nav className="flex gap-5">
          {page > 1 && <Link href={href({ status, page: page - 1 })}>Previous</Link>}
          {rows.length === PER_PAGE && <Link href={href({ status, page: page + 1 })}>Next</Link>}
        </nav>
      </PageBody>
    </>
  );
}
