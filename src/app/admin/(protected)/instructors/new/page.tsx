import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { InstructorForm } from "@/components/admin/instructor-form";
import { createInstructor } from "../actions";

export const metadata: Metadata = { title: "New instructor" };

export default async function NewInstructorPage() {
  await requireAdmin("instructors.manage");
  return (
    <>
      <PageHeader
        title="New instructor"
        actions={
          <Link href="/admin/instructors" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> Instructors
          </Link>
        }
      />
      <PageBody className="mx-auto max-w-2xl">
        <InstructorForm mode="create" action={createInstructor} />
      </PageBody>
    </>
  );
}
