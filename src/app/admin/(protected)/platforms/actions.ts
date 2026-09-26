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
import { platformSchema } from "@/lib/admin/content-schema";
import { revalidatePlatform } from "@/lib/admin/revalidate";
import { PLATFORM_DIRECTORY_FIELDS } from "@/lib/remote-work-config";
import { platformData } from "@/lib/admin/platform-data";

const FIELDS = [
  ...PLATFORM_DIRECTORY_FIELDS,
  "name",
  "slug",
  "sectionId",
  "kind",
  "tagline",
  "overview",
  "logoUrl",
  "officialUrl",
  "workType",
  "requirements",
  "geoAvailability",
  "skillsNeeded",
  "earningInfo",
  "featured",
  "displayOrder",
  "seoTitle",
  "seoDescription",
] as const;

export async function createPlatform(
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("content.create");
  const parsed = platformSchema.safeParse(formObject(formData, FIELDS));
  if (!parsed.success) {
    return actionError(
      "Please fix the highlighted fields.",
      fieldErrorsFromZod(parsed.error.issues)
    );
  }
  let newId: string;
  try {
    const d = parsed.data;
    const slug = await uniqueSlug("platform", d.slug || d.name);
    if (["categories", "niches", "advertising", "research", "types", "use-cases", "topics", "compare", "providers"].includes(slug)) throw new UserFacingError("That URL name is reserved. Choose a more specific platform slug.");
    const values = await platformData(d, formData);
    const p = await prisma.platform.create({
      data: {
        ...values,
        categories: { connect: values.categories.set },
        relatedGuides: { connect: values.relatedGuides.set },
        slug,
        name: d.name,
        sectionId: d.sectionId,
        kind: d.kind,
        tagline: d.tagline,
        overview: d.overview,
        logoUrl: d.logoUrl,
        officialUrl: d.officialUrl,
        workType: d.workType,
        requirements: d.requirements,
        geoAvailability: d.geoAvailability,
        skillsNeeded: d.skillsNeeded,
        earningInfo: d.earningInfo,
        featured: d.featured,
        displayOrder: d.displayOrder ?? 0,
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
        status: "DRAFT",
      },
    });
    newId = p.id;
    await logActivity({
      adminId: admin.id,
      action: "platform.create",
      entityType: "Platform",
      entityId: p.id,
      metadata: { name: p.name },
    });
  } catch (err) {
    return actionError(toUserMessage(err, "We couldn't create the platform."));
  }
  redirect(`/admin/platforms/${newId}`);
}

export async function updatePlatform(
  id: string,
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("content.edit");
  const parsed = platformSchema.safeParse(formObject(formData, FIELDS));
  if (!parsed.success) {
    return actionError(
      "Please fix the highlighted fields.",
      fieldErrorsFromZod(parsed.error.issues)
    );
  }
  try {
    const d = parsed.data;
    const current = await prisma.platform.findUnique({ where: { id } });
    if (!current) throw new UserFacingError("Platform not found.");

    let slug = current.slug;
    const desired = d.slug ? slugify(d.slug) : "";
    if (desired && desired !== current.slug) {
      slug = await uniqueSlug("platform", desired, id);
    }

    if (["categories", "niches", "advertising", "research", "types", "use-cases", "topics", "compare", "providers"].includes(slug)) throw new UserFacingError("That URL name is reserved. Choose a more specific platform slug.");
    const updated = await prisma.platform.update({
      where: { id },
      data: {
        ...await platformData(d, formData),
        slug,
        name: d.name,
        sectionId: d.sectionId,
        kind: d.kind,
        tagline: d.tagline,
        overview: d.overview,
        logoUrl: d.logoUrl,
        officialUrl: d.officialUrl,
        workType: d.workType,
        requirements: d.requirements,
        geoAvailability: d.geoAvailability,
        skillsNeeded: d.skillsNeeded,
        earningInfo: d.earningInfo,
        featured: d.featured,
        displayOrder: d.displayOrder ?? current.displayOrder,
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
      },
      include: { section: { select: { slug: true } } },
    });
    await logActivity({
      adminId: admin.id,
      action: "platform.update",
      entityType: "Platform",
      entityId: id,
      metadata: { name: updated.name },
    });
    revalidatePlatform(updated.section.slug, updated.slug);
    return actionOk("Platform saved.");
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
  try {
    const admin = await assertAdmin(perm);
    const p = await prisma.platform.update({
      where: { id },
      data: {
        status: to,
        publishedAt: to === "PUBLISHED" ? new Date() : undefined,
      },
      include: { section: { select: { slug: true } } },
    });
    await logActivity({
      adminId: admin.id,
      action,
      entityType: "Platform",
      entityId: id,
      metadata: { name: p.name, status: to },
    });
    revalidatePlatform(p.section.slug, p.slug);
    return actionOk(msg);
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function submitPlatformForReview(id: string): Promise<ActionResult> {
  return transition(id, "PENDING_REVIEW", "content.edit", "platform.submit", "Sent for review.");
}
export async function publishPlatform(id: string): Promise<ActionResult> {
  return transition(id, "PUBLISHED", "content.publish", "platform.publish", "Platform published.");
}
export async function unpublishPlatform(id: string): Promise<ActionResult> {
  return transition(id, "UNPUBLISHED", "content.publish", "platform.unpublish", "Platform hidden.");
}
export async function returnPlatformToDraft(id: string): Promise<ActionResult> {
  return transition(id, "DRAFT", "content.review", "platform.return_draft", "Returned to draft.");
}
export async function archivePlatform(id: string): Promise<ActionResult> {
  return transition(id, "ARCHIVED", "content.edit", "platform.archive", "Platform archived.");
}

export async function deletePlatform(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("content.delete");
  try {
    const p = await prisma.platform.findUnique({
      where: { id },
      include: { section: true, _count: { select: { guides: true, relatedGuides: true } } },
    });
    if (!p) throw new UserFacingError("Platform not found.");
    if (p._count.guides + p._count.relatedGuides > 0) {
      throw new UserFacingError(
        `${p._count.guides + p._count.relatedGuides} guide association(s) link to this platform. Reassign them first.`
      );
    }
    await prisma.platform.delete({ where: { id } });
    await logActivity({
      adminId: admin.id,
      action: "platform.delete",
      entityType: "Platform",
      entityId: id,
      metadata: { name: p.name },
    });
    revalidatePlatform(p.section.slug, p.slug);
    return actionOk("Platform deleted.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function duplicatePlatform(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("content.create");
  try {
    const source = await prisma.platform.findUniqueOrThrow({ where: { id }, include: { categories: true, relatedGuides: true } });
    const { id: oldId, createdAt, updatedAt, categories, relatedGuides, faq, marketplaceDetails, proxyDetails, ...copy } = source;
    void oldId; void createdAt; void updatedAt;
    const row = await prisma.platform.create({ data: {
      ...copy, name: `${copy.name} (copy)`.slice(0, 120), slug: await uniqueSlug("platform", `${copy.slug}-copy`),
      status: "DRAFT", publishedAt: null, featured: false, viewCount: 0,
      faq: faq === null ? undefined : faq,
      marketplaceDetails: marketplaceDetails === null ? undefined : marketplaceDetails,
      proxyDetails: proxyDetails === null ? undefined : proxyDetails,
      categories: { connect: categories.map((c) => ({ id: c.id })) },
      relatedGuides: { connect: relatedGuides.map((g) => ({ id: g.id })) },
    } });
    await logActivity({ adminId: admin.id, action: "platform.duplicate", entityType: "Platform", entityId: row.id });
    revalidatePlatform("remote-work");
    return actionOk(`Draft copy created: ${row.name}`);
  } catch (error) { return actionError(toUserMessage(error)); }
}
