import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getClassForEdit, getInstructorOptions } from "@/lib/admin/content";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { ClassForm, type ClassInitial } from "@/components/admin/class-form";
import { ContentStatusActions } from "@/components/admin/content-status-actions";
import { SessionManager } from "../session-manager";
import {
  updateClass,
  submitClassForReview,
  publishClass,
  unpublishClass,
  returnClassToDraft,
  archiveClass,
  deleteClass,
} from "../actions";

export const metadata: Metadata = { title: "Edit class" };

export default async function EditClassPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin("classes.view");
  const { id } = await params;
  const [cls, instructors] = await Promise.all([
    getClassForEdit(id),
    getInstructorOptions(),
  ]);
  if (!cls) notFound();

  const initial: ClassInitial = {
    title: cls.title,
    slug: cls.slug,
    description: cls.description,
    category: cls.category,
    level: cls.level,
    durationMinutes: String(cls.durationMinutes),
    price: (cls.priceCents / 100).toString(),
    currency: cls.currency,
    whatYouLearn: cls.whatYouLearn ?? "",
    requirements: cls.requirements ?? "",
    coverImageUrl: cls.coverImageUrl ?? "",
    instructorId: cls.instructorId,
    featured: cls.featured,
    seoTitle: cls.seoTitle ?? "",
    seoDescription: cls.seoDescription ?? "",
  };

  return (
    <>
      <PageHeader
        title="Edit class"
        description={`/classes/${cls.slug}`}
        actions={
          <Link href="/admin/classes" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> Classes
          </Link>
        }
      />
      <PageBody className="mx-auto flex max-w-3xl flex-col gap-5">
        <ContentStatusActions
          status={cls.status}
          publicHref={`/classes/${cls.slug}`}
          removeRedirect="/admin/classes"
          note="Class managers can publish classes directly."
          actions={{
            submit: submitClassForReview.bind(null, cls.id),
            publish: publishClass.bind(null, cls.id),
            unpublish: unpublishClass.bind(null, cls.id),
            returnToDraft: returnClassToDraft.bind(null, cls.id),
            archive: archiveClass.bind(null, cls.id),
            remove: deleteClass.bind(null, cls.id),
          }}
        />
        <SessionManager
          classId={cls.id}
          sessions={cls.sessions.map((s) => ({
            id: s.id,
            startsAt: s.startsAt.toISOString(),
            endsAt: s.endsAt?.toISOString() ?? null,
            seats: s.seats,
            seatsBooked: s.seatsBooked,
            meetingUrl: s.meetingUrl,
            notes: s.notes,
            isCancelled: s.isCancelled,
          }))}
        />
        <ClassForm
          mode="edit"
          action={updateClass.bind(null, cls.id)}
          initial={initial}
          instructors={instructors}
        />
      </PageBody>
    </>
  );
}
