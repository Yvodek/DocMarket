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
import { guideSchema } from "@/lib/admin/content-schema";
import { revalidateGuide } from "@/lib/admin/revalidate";
import { guideRelations } from "@/lib/admin/guide-relations";

const FIELDS = [
  "guideTypeId", "preparationTips", "videoUrl", "relatedLinks",
  "title",
  "slug",
  "sectionId",
  "categoryId",
  "platformId",
  "shortDescription",
  "content",
  "featuredImageUrl",
  "authorName",
  "difficulty",
  "readingMinutes",
  "displayOrder",
  "isPaid",
  "featured",
  "tags",
  "keywords",
  "faq",
  "canonicalUrl",
  "scheduledFor",
  "seoTitle",
  "seoDescription",
] as const;

function tagConnect(names: string[]) {
  return names.map((name) => {
    const slug = slugify(name) || name.toLowerCase();
    return { where: { slug }, create: { name, slug } };
  });
}

export async function createGuide(
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("content.create");
  const parsed = guideSchema.safeParse(formObject(formData, FIELDS));
  if (!parsed.success) {
    return actionError(
      "Please fix the highlighted fields.",
      fieldErrorsFromZod(parsed.error.issues)
    );
  }
  let newId: string;
  try {
    const d = parsed.data;
    const slug = await uniqueSlug("guide", d.slug || d.title);
    const relations = await guideRelations(formData, d.sectionId);
    const guide = await prisma.guide.create({
      data: {
        platforms: { connect: relations.platforms },
        categories: { connect: relations.categories },
        slug,
        title: d.title,
        sectionId: d.sectionId,
        categoryId: d.categoryId,
        platformId: d.platformId,
        shortDescription: d.shortDescription,
        content: d.content,
        guideTypeId: d.guideTypeId, preparationTips: d.preparationTips, videoUrl: d.videoUrl, relatedLinks: d.relatedLinks,
        featuredImageUrl: d.featuredImageUrl,
        authorName: d.authorName,
        difficulty: d.difficulty,
        readingMinutes: d.readingMinutes,
        displayOrder: d.displayOrder,
        isPaid: d.isPaid,
        featured: d.featured,
        keywords: d.keywords,
        faq: d.faq ?? undefined,
        canonicalUrl: d.canonicalUrl,
        scheduledFor: d.scheduledFor,
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
        status: "DRAFT",
        createdByAdminId: admin.id,
        tags: { connectOrCreate: tagConnect(d.tags) },
      },
    });
    newId = guide.id;
    await logActivity({
      adminId: admin.id,
      action: "guide.create",
      entityType: "Guide",
      entityId: guide.id,
      metadata: { title: guide.title },
    });
  } catch (err) {
    return actionError(toUserMessage(err, "We couldn't create the guide."));
  }
  redirect(`/admin/guides/${newId}`);
}

export async function updateGuide(
  id: string,
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("content.edit");
  const parsed = guideSchema.safeParse(formObject(formData, FIELDS));
  if (!parsed.success) {
    return actionError(
      "Please fix the highlighted fields.",
      fieldErrorsFromZod(parsed.error.issues)
    );
  }
  try {
    const d = parsed.data;
    const current = await prisma.guide.findUnique({ where: { id } });
    if (!current) throw new UserFacingError("Guide not found.");

    let slug = current.slug;
    const desired = d.slug ? slugify(d.slug) : "";
    if (desired && desired !== current.slug) {
      slug = await uniqueSlug("guide", desired, id);
    }

    const relatedIds = formData.getAll("relatedIds").map(String).filter(Boolean);
    const relations = await guideRelations(formData, d.sectionId);

    const updated = await prisma.guide.update({
      where: { id },
      data: {
        platforms: { set: relations.platforms },
        categories: { set: relations.categories },
        title: d.title,
        slug,
        sectionId: d.sectionId,
        categoryId: d.categoryId,
        platformId: d.platformId,
        shortDescription: d.shortDescription,
        content: d.content,
        guideTypeId: d.guideTypeId, preparationTips: d.preparationTips, videoUrl: d.videoUrl, relatedLinks: d.relatedLinks,
        featuredImageUrl: d.featuredImageUrl,
        authorName: d.authorName,
        difficulty: d.difficulty,
        readingMinutes: d.readingMinutes,
        displayOrder: d.displayOrder,
        isPaid: d.isPaid,
        featured: d.featured,
        keywords: d.keywords,
        faq: d.faq ?? undefined,
        canonicalUrl: d.canonicalUrl,
        scheduledFor: d.scheduledFor,
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
        contentUpdatedAt: new Date(),
        tags: { set: [], connectOrCreate: tagConnect(d.tags) },
        relatedTo: { set: relatedIds.map((rid) => ({ id: rid })) },
      },
      include: { section: { select: { slug: true } } },
    });
    await logActivity({
      adminId: admin.id,
      action: "guide.update",
      entityType: "Guide",
      entityId: id,
      metadata: { title: updated.title },
    });
    revalidateGuide(updated.slug, updated.section.slug);
    return actionOk("Guide saved.");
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
    const g = await prisma.guide.update({
      where: { id },
      data: {
        status: to,
        publishedAt:
          to === "PUBLISHED" ? new Date() : undefined,
        scheduledFor: to === "PUBLISHED" ? null : undefined,
      },
      include: { section: { select: { slug: true } } },
    });
    await logActivity({
      adminId: admin.id,
      action,
      entityType: "Guide",
      entityId: id,
      metadata: { title: g.title, status: to },
    });
    revalidateGuide(g.slug, g.section.slug);
    return actionOk(msg);
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function submitGuideForReview(id: string): Promise<ActionResult> {
  return transition(id, "PENDING_REVIEW", "content.edit", "guide.submit", "Sent for review.");
}
export async function publishGuide(id: string): Promise<ActionResult> {
  return transition(id, "PUBLISHED", "content.publish", "guide.publish", "Guide published.");
}
export async function unpublishGuide(id: string): Promise<ActionResult> {
  return transition(id, "UNPUBLISHED", "content.publish", "guide.unpublish", "Guide hidden.");
}
export async function returnGuideToDraft(id: string): Promise<ActionResult> {
  return transition(id, "DRAFT", "content.review", "guide.return_draft", "Returned to draft.");
}
export async function archiveGuide(id: string): Promise<ActionResult> {
  return transition(id, "ARCHIVED", "content.edit", "guide.archive", "Guide archived.");
}

export async function deleteGuide(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("content.delete");
  try {
    const g = await prisma.guide.findUnique({ where: { id } });
    if (!g) throw new UserFacingError("Guide not found.");
    await prisma.guide.delete({ where: { id } });
    await logActivity({
      adminId: admin.id,
      action: "guide.delete",
      entityType: "Guide",
      entityId: id,
      metadata: { title: g.title },
    });
    revalidateGuide(g.slug);
    return actionOk("Guide deleted.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function duplicateGuide(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("content.create");
  let newId: string | null = null;
  try {
    const src = await prisma.guide.findUnique({
      where: { id },
      include: { tags: true },
    });
    if (!src) throw new UserFacingError("Guide not found.");
    const title = `${src.title} (copy)`;
    const copy = await prisma.guide.create({
      data: {
        slug: await uniqueSlug("guide", title),
        title,
        sectionId: src.sectionId,
        categoryId: src.categoryId,
        platformId: src.platformId,
        shortDescription: src.shortDescription,
        content: src.content,
        guideTypeId: src.guideTypeId, preparationTips: src.preparationTips, videoUrl: src.videoUrl, relatedLinks: src.relatedLinks ?? undefined,
        featuredImageUrl: src.featuredImageUrl,
        authorName: src.authorName,
        difficulty: src.difficulty,
        readingMinutes: src.readingMinutes,
        displayOrder: src.displayOrder,
        isPaid: src.isPaid,
        keywords: src.keywords,
        seoTitle: src.seoTitle,
        seoDescription: src.seoDescription,
        status: "DRAFT",
        createdByAdminId: admin.id,
        tags: { connect: src.tags.map((t) => ({ id: t.id })) },
      },
    });
    newId = copy.id;
    await logActivity({
      adminId: admin.id,
      action: "guide.duplicate",
      entityType: "Guide",
      entityId: copy.id,
      metadata: { from: id },
    });
  } catch (err) {
    return actionError(toUserMessage(err, "We couldn't duplicate the guide."));
  }
  redirect(`/admin/guides/${newId}`);
}
