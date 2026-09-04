"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth/current-admin";
import { logActivity } from "@/lib/admin/audit";
import { toUserMessage, UserFacingError } from "@/lib/admin/errors";
import {
  actionError,
  actionOk,
  fieldErrorsFromZod,
  formObject,
  type ActionResult,
} from "@/lib/admin/form";
import { slugify, uniqueSlug } from "@/lib/admin/slug";
import { resourceSchema } from "@/lib/admin/content-schema";
import { revalidateResources } from "@/lib/admin/revalidate";

const FIELDS = [
  "name",
  "slug",
  "category",
  "description",
  "websiteUrl",
  "officialUrl",
  "country",
  "region",
  "availability",
  "requirements",
  "verificationRequirements",
  "fees",
  "processingTime",
  "currencies",
  "rating",
  "featured",
  "displayOrder",
  "seoTitle",
  "seoDescription",
] as const;

export async function createResource(
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("resources.manage");
  const parsed = resourceSchema.safeParse(formObject(formData, FIELDS));
  if (!parsed.success) {
    return actionError(
      "Please fix the highlighted fields.",
      fieldErrorsFromZod(parsed.error.issues)
    );
  }
  let newId: string;
  try {
    const d = parsed.data;
    const slug = await uniqueSlug("resource", d.slug || d.name);
    const r = await prisma.resource.create({
      data: {
        slug,
        name: d.name,
        category: d.category,
        description: d.description,
        websiteUrl: d.websiteUrl,
        officialUrl: d.officialUrl,
        country: d.country,
        region: d.region,
        availability: d.availability,
        requirements: d.requirements,
        verificationRequirements: d.verificationRequirements,
        fees: d.fees,
        processingTime: d.processingTime,
        currencies: d.currencies,
        rating: d.rating,
        featured: d.featured,
        displayOrder: d.displayOrder ?? 0,
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
        status: "DRAFT",
        lastReviewedAt: new Date(),
      },
    });
    newId = r.id;
    await logActivity({
      adminId: admin.id,
      action: "resource.create",
      entityType: "Resource",
      entityId: r.id,
      metadata: { name: r.name },
    });
  } catch (err) {
    return actionError(toUserMessage(err, "We couldn't create the resource."));
  }
  redirect(`/admin/resources/${newId}`);
}

export async function updateResource(
  id: string,
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("resources.manage");
  const parsed = resourceSchema.safeParse(formObject(formData, FIELDS));
  if (!parsed.success) {
    return actionError(
      "Please fix the highlighted fields.",
      fieldErrorsFromZod(parsed.error.issues)
    );
  }
  try {
    const d = parsed.data;
    const current = await prisma.resource.findUnique({ where: { id } });
    if (!current) throw new UserFacingError("Resource not found.");

    let slug = current.slug;
    const desired = d.slug ? slugify(d.slug) : "";
    if (desired && desired !== current.slug) {
      slug = await uniqueSlug("resource", desired, id);
    }

    const updated = await prisma.resource.update({
      where: { id },
      data: {
        slug,
        name: d.name,
        category: d.category,
        description: d.description,
        websiteUrl: d.websiteUrl,
        officialUrl: d.officialUrl,
        country: d.country,
        region: d.region,
        availability: d.availability,
        requirements: d.requirements,
        verificationRequirements: d.verificationRequirements,
        fees: d.fees,
        processingTime: d.processingTime,
        currencies: d.currencies,
        rating: d.rating,
        featured: d.featured,
        displayOrder: d.displayOrder ?? current.displayOrder,
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
        lastReviewedAt: new Date(),
      },
    });
    await logActivity({
      adminId: admin.id,
      action: "resource.update",
      entityType: "Resource",
      entityId: id,
      metadata: { name: updated.name },
    });
    revalidateResources();
    return actionOk("Resource saved.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

async function transition(
  id: string,
  to: "DRAFT" | "PENDING_REVIEW" | "PUBLISHED" | "UNPUBLISHED" | "ARCHIVED",
  perm: Parameters<typeof assertAdmin>[0],
  action: string,
  msg: string
): Promise<ActionResult> {
  const admin = await assertAdmin(perm);
  try {
    const r = await prisma.resource.update({
      where: { id },
      data: { status: to },
    });
    await logActivity({
      adminId: admin.id,
      action,
      entityType: "Resource",
      entityId: id,
      metadata: { name: r.name, status: to },
    });
    revalidateResources();
    return actionOk(msg);
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function submitResourceForReview(id: string): Promise<ActionResult> {
  return transition(id, "PENDING_REVIEW", "resources.manage", "resource.submit", "Sent for review.");
}
export async function publishResource(id: string): Promise<ActionResult> {
  return transition(id, "PUBLISHED", "content.publish", "resource.publish", "Resource published.");
}
export async function unpublishResource(id: string): Promise<ActionResult> {
  return transition(id, "UNPUBLISHED", "content.publish", "resource.unpublish", "Resource hidden.");
}
export async function returnResourceToDraft(id: string): Promise<ActionResult> {
  return transition(id, "DRAFT", "content.review", "resource.return_draft", "Returned to draft.");
}
export async function archiveResource(id: string): Promise<ActionResult> {
  return transition(id, "ARCHIVED", "resources.manage", "resource.archive", "Resource archived.");
}

export async function deleteResource(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("resources.manage");
  try {
    const r = await prisma.resource.findUnique({ where: { id } });
    if (!r) throw new UserFacingError("Resource not found.");
    await prisma.resource.delete({ where: { id } });
    await logActivity({
      adminId: admin.id,
      action: "resource.delete",
      entityType: "Resource",
      entityId: id,
      metadata: { name: r.name },
    });
    revalidateResources();
    return actionOk("Resource deleted.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}
