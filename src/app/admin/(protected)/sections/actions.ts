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
import { sectionSchema, guideCategorySchema } from "@/lib/admin/content-schema";
import { revalidateSection, revalidateHome } from "@/lib/admin/revalidate";
import { sectionSlugProblem } from "@/lib/admin/section-slug";
import type { Prisma } from "@/generated/prisma/client";

async function validateParent(tx: Prisma.TransactionClient, parentId: string | null, id?: string) {
  if (!parentId) return;
  const parent = await tx.section.findUnique({ where: { id: parentId } });
  if (!parent || parent.id === id || parent.parentId) throw new UserFacingError("Choose a different main category as the parent.");
  if (id && await tx.section.count({ where: { parentId: id } })) throw new UserFacingError("Move this category's child pages first. Main categories can contain child pages; child pages can contain guide topics.");
}

const SECTION_FIELDS = [
  "parentId",
  "name",
  "slug",
  "tagline",
  "description",
  "iconKey",
  "heroSearchHints",
  "displayOrder",
  "isActive",
  "showInMegaMenu",
  "seoTitle",
  "seoDescription",
] as const;

export async function createSection(
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("taxonomy.manage");
  const parsed = sectionSchema.safeParse(formObject(formData, SECTION_FIELDS));
  if (!parsed.success) {
    return actionError("Please fix the highlighted fields.", fieldErrorsFromZod(parsed.error.issues));
  }
  let id: string;
  try {
    const { slug: requestedSlug, displayOrder, ...data } = parsed.data;
    const slug = requestedSlug || slugify(data.name);
    const problem = sectionSlugProblem(slug);
    if (problem) return actionError(problem, { slug: problem });
    if (await prisma.section.findUnique({ where: { slug } })) {
      return actionError("A category already uses that URL.", { slug: "Choose a unique URL name." });
    }
    const section = await prisma.$transaction(async (tx) => {
      await validateParent(tx, data.parentId);
      return tx.section.create({
      data: { ...data, slug, displayOrder: displayOrder ?? 0 },
      });
    }, { isolationLevel: "Serializable" });
    id = section.id;
    await logActivity({ adminId: admin.id, action: "section.create", entityType: "Section", entityId: id, metadata: { name: section.name } });
    revalidateSection(slug);
  } catch (err) {
    return actionError(toUserMessage(err));
  }
  redirect(`/admin/sections/${id}`);
}

export async function deleteSection(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("taxonomy.manage");
  try {
    const section = await prisma.$transaction(async (tx) => {
      const current = await tx.section.findUnique({
        where: { id },
        include: { _count: { select: { guides: true, platforms: true, categories: true, children: true } } },
      });
      if (!current) throw new UserFacingError("Category not found.");
      if (current._count.guides || current._count.platforms || current._count.categories || current._count.children) {
        throw new UserFacingError("Move or remove this category's guides, platforms and subcategories first. You can hide it by unchecking Active instead.");
      }
      await tx.section.delete({ where: { id } });
      return current;
    }, { isolationLevel: "Serializable" });
    await logActivity({ adminId: admin.id, action: "section.delete", entityType: "Section", entityId: id, metadata: { name: section.name } });
    revalidateSection(section.slug);
    return actionOk("Category deleted.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function updateSection(
  id: string,
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("taxonomy.manage");
  const parsed = sectionSchema.safeParse(formObject(formData, SECTION_FIELDS));
  if (!parsed.success) {
    return actionError(
      "Please fix the highlighted fields.",
      fieldErrorsFromZod(parsed.error.issues)
    );
  }
  try {
    const d = parsed.data;
    const section = await prisma.$transaction(async (tx) => {
      await validateParent(tx, d.parentId, id);
      return tx.section.update({
      where: { id },
      data: {
        parentId: d.parentId,
        name: d.name,
        tagline: d.tagline,
        description: d.description,
        iconKey: d.iconKey,
        heroSearchHints: d.heroSearchHints,
        displayOrder: d.displayOrder ?? 0,
        isActive: d.isActive,
        showInMegaMenu: d.showInMegaMenu,
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
      },
      });
    }, { isolationLevel: "Serializable" });
    await logActivity({
      adminId: admin.id,
      action: "section.update",
      entityType: "Section",
      entityId: id,
      metadata: { name: section.name },
    });
    revalidateSection(section.slug);
    revalidateHome();
    return actionOk("Section saved.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

const CATEGORY_FIELDS = [
  "name",
  "sectionId",
  "description",
  "displayOrder",
  "isActive",
] as const;

export async function createCategory(
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("taxonomy.manage");
  const parsed = guideCategorySchema.safeParse(formObject(formData, CATEGORY_FIELDS));
  if (!parsed.success) {
    return actionError("Please fix the highlighted fields.", fieldErrorsFromZod(parsed.error.issues));
  }
  try {
    const d = parsed.data;
    const cat = await prisma.guideCategory.create({
      data: {
        slug: await uniqueSlug("guideCategory", d.name),
        name: d.name,
        sectionId: d.sectionId,
        description: d.description,
        displayOrder: d.displayOrder ?? 0,
        isActive: d.isActive,
      },
    });
    await logActivity({
      adminId: admin.id,
      action: "category.create",
      entityType: "GuideCategory",
      entityId: cat.id,
      metadata: { name: cat.name },
    });
    revalidateHome();
    return actionOk("Category added.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function updateCategory(
  id: string,
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("taxonomy.manage");
  const parsed = guideCategorySchema.safeParse(formObject(formData, CATEGORY_FIELDS));
  if (!parsed.success) {
    return actionError("Please fix the highlighted fields.", fieldErrorsFromZod(parsed.error.issues));
  }
  try {
    const d = parsed.data;
    const previous = await prisma.guideCategory.findUnique({ where: { id }, include: { _count: { select: { guides: true } } } });
    if (!previous) throw new UserFacingError("Subcategory not found.");
    if (previous.isDirectory) throw new UserFacingError("Manage directory categories under Admin → Remote Work → Categories.");
    if (previous.sectionId !== d.sectionId && previous._count.guides > 0) {
      throw new UserFacingError("Move the guides to their new section and subcategory in the guide editor first, then move this empty subcategory.");
    }
    const cat = await prisma.guideCategory.update({
      where: { id },
      data: {
        name: d.name,
        sectionId: d.sectionId,
        description: d.description,
        displayOrder: d.displayOrder ?? 0,
        isActive: d.isActive,
      },
    });
    await logActivity({
      adminId: admin.id,
      action: "category.update",
      entityType: "GuideCategory",
      entityId: id,
      metadata: { name: cat.name },
    });
    revalidateHome();
    return actionOk("Category saved.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("taxonomy.manage");
  try {
    const cat = await prisma.guideCategory.findUnique({
      where: { id },
      include: { _count: { select: { guides: true } } },
    });
    if (!cat) throw new UserFacingError("Category not found.");
    if (cat.isDirectory) throw new UserFacingError("Manage directory categories under Admin → Remote Work → Categories.");
    if (cat._count.guides > 0) {
      throw new UserFacingError(
        `${cat._count.guides} guide(s) use this category. Move them first.`
      );
    }
    await prisma.guideCategory.delete({ where: { id } });
    await logActivity({
      adminId: admin.id,
      action: "category.delete",
      entityType: "GuideCategory",
      entityId: id,
      metadata: { name: cat.name },
    });
    revalidateHome();
    return actionOk("Category deleted.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function renameTag(
  id: string,
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("taxonomy.manage");
  const name = (formData.get("name") ?? "").toString().trim();
  if (name.length < 2) return actionError("Enter a tag name.");
  try {
    const slug = slugify(name) || name.toLowerCase();
    const clash = await prisma.tag.findFirst({ where: { slug, id: { not: id } } });
    if (clash) throw new UserFacingError("Another tag already uses that name.");
    await prisma.tag.update({ where: { id }, data: { name, slug } });
    await logActivity({
      adminId: admin.id,
      action: "tag.rename",
      entityType: "Tag",
      entityId: id,
      metadata: { name },
    });
    revalidateHome();
    return actionOk("Tag renamed.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function deleteTag(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("taxonomy.manage");
  try {
    const tag = await prisma.tag.findUnique({ where: { id } });
    if (!tag) throw new UserFacingError("Tag not found.");
    // M2M relation rows clear automatically; guides keep their other tags.
    await prisma.tag.delete({ where: { id } });
    await logActivity({
      adminId: admin.id,
      action: "tag.delete",
      entityType: "Tag",
      entityId: id,
      metadata: { name: tag.name },
    });
    revalidateHome();
    return actionOk("Tag deleted.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}
