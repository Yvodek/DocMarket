import {PlatformGuideManager} from "@/components/admin/platform-guide-manager";
import {getPlatformGuides} from "@/lib/platform-guides";
import {roleCan,normalizeRole} from "@/lib/auth/roles";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getPlatformForEdit, getSectionOptions } from "@/lib/admin/content";
import { prisma } from "@/lib/prisma";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { PlatformForm, type PlatformInitial } from "@/components/admin/platform-form";
import { ContentStatusActions } from "@/components/admin/content-status-actions";
import { getPlatformDirectoryOptions } from "@/lib/admin/content";
import { readDetails } from "@/lib/marketplace-config";
import { PLATFORM_DIRECTORY_FIELDS } from "@/lib/remote-work-config";
import {
  updatePlatform,
  submitPlatformForReview,
  publishPlatform,
  unpublishPlatform,
  returnPlatformToDraft,
  archivePlatform,
  deletePlatform,
} from "../actions";

export const metadata: Metadata = { title: "Edit platform" };

export default async function EditPlatformPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin=await requireAdmin("content.view");
  const role=normalizeRole(admin.role);
  const { id } = await params;
  const [platform, sections] = await Promise.all([
    getPlatformForEdit(id),
    getSectionOptions(),
  ]);
  if (!platform) notFound();
  const directory = await getPlatformDirectoryOptions();
  const platformGuides=await getPlatformGuides(id,true);
  const directoryValues: Record<string, string> = {};
  for (const key of PLATFORM_DIRECTORY_FIELDS) {
    const value = platform[key as keyof typeof platform];
    directoryValues[key] = key === "faq" ? JSON.stringify(value || []) : value instanceof Date ? value.toISOString().slice(0, 10) : Array.isArray(value) ? value.join(", ") : String(value ?? "");
  }

  for (const [key, value] of Object.entries(readDetails(platform.marketplaceDetails))) directoryValues[`seller.${key}`] = value;

  for (const [key, value] of Object.entries(readDetails(platform.proxyDetails))) directoryValues[`proxy.${key}`] = value;

  const section = await prisma.section.findUnique({
    where: { id: platform.sectionId },
    select: { slug: true },
  });

  const initial: PlatformInitial = {
    name: platform.name,
    slug: platform.slug,
    sectionId: platform.sectionId,
    kind: platform.kind,
    tagline: platform.tagline ?? "",
    overview: platform.overview ?? "",
    logoUrl: platform.logoUrl ?? "",
    officialUrl: platform.officialUrl ?? "",
    workType: platform.workType ?? "",
    requirements: platform.requirements ?? "",
    geoAvailability: platform.geoAvailability ?? "",
    skillsNeeded: platform.skillsNeeded ?? "",
    earningInfo: platform.earningInfo ?? "",
    featured: platform.featured,
    displayOrder: String(platform.displayOrder),
    seoTitle: platform.seoTitle ?? "",
    seoDescription: platform.seoDescription ?? "",
  };

  return (
    <>
      <PageHeader
        title="Edit platform"
        description={section ? `/${section.slug}/${platform.slug}` : `/${platform.slug}`}
        actions={
          <Link href="/admin/platforms" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> Platforms
          </Link>
        }
      />
      <PageBody className="mx-auto flex max-w-3xl flex-col gap-5">
        <ContentStatusActions
          status={platform.status}
          publicHref={section ? `/${section.slug}/${platform.slug}` : undefined}
          removeRedirect="/admin/platforms"
          note="Editors submit for review; publishing needs a reviewer or super admin."
          actions={{
            submit: submitPlatformForReview.bind(null, platform.id),
            publish: publishPlatform.bind(null, platform.id),
            unpublish: unpublishPlatform.bind(null, platform.id),
            returnToDraft: returnPlatformToDraft.bind(null, platform.id),
            archive: archivePlatform.bind(null, platform.id),
            remove: deletePlatform.bind(null, platform.id),
          }}
        />
        <PlatformGuideManager key={platform.preparationHeading+platformGuides.map(g=>g.id+g.updatedAt.toISOString()).join()} platformId={id} heading={platform.preparationHeading} guides={platformGuides.map(g=>({id:g.id,title:g.title,status:g.status,featured:g.featured,type:g.guideType?.name||"General guide",displayOrder:g.displayOrder}))} canEdit={roleCan(role,"content.edit")} canCreate={roleCan(role,"content.create")} canPublish={roleCan(role,"content.publish")} canDelete={roleCan(role,"content.delete")} />
        <PlatformForm
          mode="edit"
          action={updatePlatform.bind(null, platform.id)}
          initial={initial}
          sections={sections}
          {...directory}
          directoryValues={directoryValues}
          categoryIds={platform.categories.map((c) => c.id)}
          guideIds={platform.relatedGuides.map((g) => g.id)}
        />
      </PageBody>
    </>
  );
}
