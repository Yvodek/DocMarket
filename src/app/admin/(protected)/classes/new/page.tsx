import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getInstructorOptions } from "@/lib/admin/content";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { ClassForm } from "@/components/admin/class-form";
import { createClass } from "../actions";

export const metadata: Metadata = { title: "New class" };

export default async function NewClassPage() {
  await requireAdmin("classes.manage");
  const instructors = await getInstructorOptions();

  return (
    <>
      <PageHeader
        title="New class"
        description="Saved as a draft. Add sessions after saving."
        actions={
          <Link href="/admin/classes" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> Classes
          </Link>
        }
      />
      <PageBody className="mx-auto max-w-3xl">
        <ClassForm mode="create" action={createClass} instructors={instructors} />
      </PageBody>
    </>
  );
}
