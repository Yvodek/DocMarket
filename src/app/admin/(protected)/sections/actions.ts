"use server";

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

const SECTION_FIELDS = [
  "name",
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
    const section = await prisma.section.update({
      where: { id },
      data: {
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
