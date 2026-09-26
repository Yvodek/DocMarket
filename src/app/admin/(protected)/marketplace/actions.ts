"use server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth/current-admin";
import { logActivity } from "@/lib/admin/audit";
import { actionError, actionOk, fieldErrorsFromZod, type ActionResult } from "@/lib/admin/form";
import { toUserMessage, UserFacingError } from "@/lib/admin/errors";
import { marketplaceCategorySchema, nicheSchema, marketplaceLandingSchema } from "@/lib/marketplace-config";
import { revalidateHome } from "@/lib/admin/revalidate";

export async function saveMarketplaceCategory(id: string | null, _prev: ActionResult | undefined, form: FormData): Promise<ActionResult> {
  const admin = await assertAdmin("taxonomy.manage");
  const fields = Object.fromEntries(form);
  const parsed = marketplaceCategorySchema.safeParse(fields);
  const details = nicheSchema.safeParse(fields);
  if (!parsed.success) return actionError("Check the category fields.", fieldErrorsFromZod(parsed.error.issues));
  if (!details.success) return actionError("Check the niche research fields.", fieldErrorsFromZod(details.error.issues));
  const guideIds = [...new Set(form.getAll("guideIds").map(String))];
  let savedId: string;
  try {
    const section = await prisma.section.findUniqueOrThrow({ where: { slug: "marketplace" } });
    if (guideIds.length > 100 || await prisma.guide.count({ where: { id: { in: guideIds }, sectionId: section.id } }) !== guideIds.length) throw new UserFacingError("Select valid Marketplace guides.");
    if (id && !await prisma.guideCategory.findFirst({ where: { id, sectionId: section.id, isDirectory: true, directoryType: parsed.data.directoryType } })) throw new UserFacingError("Marketplace item not found or its type has changed.");
    const data = { ...parsed.data, details: details.data, sectionId: section.id, isDirectory: true };
    const row = id ? await prisma.guideCategory.update({ where: { id }, data: { ...data, relatedGuides: { set: guideIds.map((id) => ({ id })) } } }) : await prisma.guideCategory.create({ data: { ...data, relatedGuides: { connect: guideIds.map((id) => ({ id })) } } });
    savedId = row.id;
    await logActivity({ adminId: admin.id, action: id ? "marketplace.category.update" : "marketplace.category.create", entityType: "GuideCategory", entityId: row.id, metadata: { name: row.name, type: row.directoryType } });
    revalidateHome();
  } catch (error) { return actionError(toUserMessage(error)); }
  if (!id) redirect(`/admin/marketplace/categories/${savedId}`);
  return actionOk("Category saved. Public pages update on their next load.");
}

export async function deleteMarketplaceCategory(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("taxonomy.manage");
  try {
    await prisma.$transaction(async (tx) => {
      const row = await tx.guideCategory.findFirst({ where: { id, isDirectory: true, section: { slug: "marketplace" } }, include: { _count: { select: { platforms: true, guides: true, relatedGuides: true } } } });
      if (!row) throw new UserFacingError("Item not found.");
      if (row._count.platforms || row._count.guides || row._count.relatedGuides) throw new UserFacingError("Move or unlink associated platforms and guides before deleting, or unpublish this item.");
      await tx.guideCategory.delete({ where: { id } });
    }, { isolationLevel: "Serializable" });
    await logActivity({ adminId: admin.id, action: "marketplace.category.delete", entityType: "GuideCategory", entityId: id });
    revalidateHome();
    return actionOk("Item deleted.");
  } catch (error) { return actionError(toUserMessage(error)); }
}

export async function saveMarketplaceLanding(_prev: ActionResult | undefined, form: FormData): Promise<ActionResult> {
  const admin = await assertAdmin("taxonomy.manage");
  const parsed = marketplaceLandingSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return actionError("Check the landing-page fields.", fieldErrorsFromZod(parsed.error.issues));
  try {
    await prisma.section.update({ where: { slug: "marketplace" }, data: { directorySettings: parsed.data } });
    await logActivity({ adminId: admin.id, action: "marketplace.landing.update", entityType: "Section", metadata: { slug: "marketplace" } });
    revalidateHome(); return actionOk("Marketplace landing page saved.");
  } catch (error) { return actionError(toUserMessage(error)); }
}
