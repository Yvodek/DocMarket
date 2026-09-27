import type { Metadata } from "next";
import { GuideFileEditor } from "@/components/admin/guide-sale-forms";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getGuideForEdit, getGuideFormData } from "@/lib/admin/content";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { GuideForm, type GuideInitial } from "@/components/admin/guide-form";
import { ContentStatusActions } from "@/components/admin/content-status-actions";
import {
  updateGuide,
  submitGuideForReview,
  publishGuide,
  unpublishGuide,
  returnGuideToDraft,
  archiveGuide,
  deleteGuide,
} from "../actions";

export const metadata: Metadata = { title: "Edit guide" };

function toLocalInput(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export default async function EditGuidePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin("content.view");
  const { id } = await params;
  const [guide, ref] = await Promise.all([
    getGuideForEdit(id),
    getGuideFormData(id),
  ]);
  if (!guide) notFound();
  const offer = await prisma.guideDownload.findUnique({ where: { guideId: id }, select: { fileName: true, priceCents: true, currency: true, enabled: true } });

  const initial: GuideInitial = {
    guideTypeId:guide.guideTypeId, preparationTips:guide.preparationTips||"", videoUrl:guide.videoUrl||"", relatedLinks:guide.relatedLinks,
    title: guide.title,
    slug: guide.slug,
    sectionId: guide.sectionId,
    categoryId: guide.categoryId,
    platformId: guide.platformId,
    platformIds: guide.platforms.map((p) => p.id),
    categoryIds: guide.categories.map((c) => c.id),
    shortDescription: guide.shortDescription ?? "",
    content: guide.content,
    featuredImageUrl: guide.featuredImageUrl ?? "",
    authorName: guide.authorName ?? "",
    difficulty: guide.difficulty,
    readingMinutes: guide.readingMinutes?.toString() ?? "",
    displayOrder: String(guide.displayOrder),
    isPaid: guide.isPaid,
    featured: guide.featured,
    tags: guide.tags.map((t) => t.name).join(", "),
    keywords: guide.keywords ?? "",
    faq: guide.faq ? JSON.stringify(guide.faq, null, 2) : "",
    canonicalUrl: guide.canonicalUrl ?? "",
    scheduledFor: guide.scheduledFor ? toLocalInput(guide.scheduledFor) : "",
    seoTitle: guide.seoTitle ?? "",
    seoDescription: guide.seoDescription ?? "",
    related: guide.relatedTo,
  };

  const boundUpdate = updateGuide.bind(null, guide.id);

  return (
    <>
      <PageHeader
        title="Edit guide"
        description={`/guides/${guide.slug}`}
        actions={
          <Link
            href="/admin/guides"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" /> Guides
          </Link>
        }
      />
      <PageBody className="mx-auto flex max-w-3xl flex-col gap-5">
        <ContentStatusActions
          status={guide.status}
          publicHref={`/guides/${guide.slug}`}
          removeRedirect="/admin/guides"
          note="Editors submit for review; publishing needs a reviewer or super admin."
          actions={{
            submit: submitGuideForReview.bind(null, guide.id),
            publish: publishGuide.bind(null, guide.id),
            unpublish: unpublishGuide.bind(null, guide.id),
            returnToDraft: returnGuideToDraft.bind(null, guide.id),
            archive: archiveGuide.bind(null, guide.id),
            remove: deleteGuide.bind(null, guide.id),
          }}
        />
        {guide.platformId && <Link href={`/admin/platforms/${guide.platformId}#platform-guides`} className="text-sm text-primary">Back to platform guides</Link>}
        <GuideForm
          mode="edit"
          guideTypes={ref.guideTypes}
          action={boundUpdate}
          initial={initial}
          sections={ref.sections}
          categories={ref.categories}
          platforms={ref.platforms}
          allGuides={ref.guides}
        />
        <GuideFileEditor guideId={guide.id} offer={offer}/>
      </PageBody>
    </>
  );
}
