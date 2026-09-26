import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getGuideFormData } from "@/lib/admin/content";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { GuideForm } from "@/components/admin/guide-form";
import { createGuide } from "../actions";

export const metadata: Metadata = { title: "New guide" };

export default async function NewGuidePage({searchParams}:{searchParams:Promise<{platformId?:string}>}) {
  await requireAdmin("content.create");
  const { sections, categories, platforms, guides, guideTypes } = await getGuideFormData();

  const {platformId}=await searchParams;
  const linked=platforms.find(p=>p.id===platformId);
  return (
    <>
      <PageHeader
        title="New guide"
        description="Saved as a draft — submit it for review when it's ready."
        actions={
          <Link
            href="/admin/guides"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" /> Guides
          </Link>
        }
      />
      <PageBody className="mx-auto max-w-3xl">
        <GuideForm
          mode="create"
          defaultPlatformId={linked?.id} defaultSectionId={linked?.sectionId||undefined} guideTypes={guideTypes}
          action={createGuide}
          sections={sections}
          categories={categories}
          platforms={platforms}
          allGuides={guides}
        />
      </PageBody>
    </>
  );
}
