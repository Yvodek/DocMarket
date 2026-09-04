import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getResourceForEdit } from "@/lib/admin/content";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { ResourceForm, type ResourceInitial } from "@/components/admin/resource-form";
import { ContentStatusActions } from "@/components/admin/content-status-actions";
import {
  updateResource,
  submitResourceForReview,
  publishResource,
  unpublishResource,
  returnResourceToDraft,
  archiveResource,
  deleteResource,
} from "../actions";

export const metadata: Metadata = { title: "Edit resource" };

export default async function EditResourcePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin("resources.view");
  const { id } = await params;
  const resource = await getResourceForEdit(id);
  if (!resource) notFound();

  const initial: ResourceInitial = {
    name: resource.name,
    slug: resource.slug,
    category: resource.category,
    description: resource.description ?? "",
    websiteUrl: resource.websiteUrl ?? "",
    officialUrl: resource.officialUrl ?? "",
    country: resource.country ?? "",
    region: resource.region ?? "",
    availability: resource.availability ?? "",
    requirements: resource.requirements ?? "",
    verificationRequirements: resource.verificationRequirements ?? "",
    fees: resource.fees ?? "",
    processingTime: resource.processingTime ?? "",
    currencies: resource.currencies ?? "",
    rating: resource.rating?.toString() ?? "",
    featured: resource.featured,
    displayOrder: String(resource.displayOrder),
    seoTitle: resource.seoTitle ?? "",
    seoDescription: resource.seoDescription ?? "",
  };

  return (
    <>
      <PageHeader
        title="Edit resource"
        description={`/r/${resource.slug}`}
        actions={
          <Link href="/admin/resources" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> Resources
          </Link>
        }
      />
      <PageBody className="mx-auto flex max-w-3xl flex-col gap-5">
        <ContentStatusActions
          status={resource.status}
          publicHref={`/r/${resource.slug}`}
          removeRedirect="/admin/resources"
          note="Editors submit for review; publishing needs a reviewer or super admin."
          actions={{
            submit: submitResourceForReview.bind(null, resource.id),
            publish: publishResource.bind(null, resource.id),
            unpublish: unpublishResource.bind(null, resource.id),
            returnToDraft: returnResourceToDraft.bind(null, resource.id),
            archive: archiveResource.bind(null, resource.id),
            remove: deleteResource.bind(null, resource.id),
          }}
        />
        <ResourceForm mode="edit" action={updateResource.bind(null, resource.id)} initial={initial} />
      </PageBody>
    </>
  );
}
