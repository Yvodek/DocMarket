import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { prisma } from "@/lib/prisma";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { InstructorForm, type InstructorInitial } from "@/components/admin/instructor-form";
import { updateInstructor } from "../actions";

export const metadata: Metadata = { title: "Edit instructor" };

export default async function EditInstructorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin("instructors.manage");
  const { id } = await params;
  const instructor = await prisma.instructor.findUnique({ where: { id } });
  if (!instructor) notFound();

  const initial: InstructorInitial = {
    id: instructor.id,
    name: instructor.name,
    slug: instructor.slug,
    bio: instructor.bio ?? "",
    avatarUrl: instructor.avatarUrl ?? "",
    expertise: instructor.expertise ?? "",
    isActive: instructor.isActive,
  };

  return (
    <>
      <PageHeader
        title={instructor.name}
        actions={
          <Link href="/admin/instructors" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> Instructors
          </Link>
        }
      />
      <PageBody className="mx-auto max-w-2xl">
        <InstructorForm mode="edit" action={updateInstructor.bind(null, instructor.id)} initial={initial} />
      </PageBody>
    </>
  );
}
