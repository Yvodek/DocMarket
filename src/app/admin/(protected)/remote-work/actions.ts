"use server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth/current-admin";
import { logActivity } from "@/lib/admin/audit";
import { actionError, actionOk, fieldErrorsFromZod, type ActionResult } from "@/lib/admin/form";
import { toUserMessage, UserFacingError } from "@/lib/admin/errors";
import { directoryCategorySchema, landingSchema } from "@/lib/remote-work-config";
import { revalidateHome } from "@/lib/admin/revalidate";

export async function saveRemoteCategory(id: string | null, _prev: ActionResult | undefined, form: FormData): Promise<ActionResult> {
  const admin = await assertAdmin("taxonomy.manage");
  const parsed = directoryCategorySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return actionError("Check the category fields.", fieldErrorsFromZod(parsed.error.issues));
  let savedId: string;
  try {
    const section = await prisma.section.findUniqueOrThrow({ where: { slug: "remote-work" } });
    if (id && !await prisma.guideCategory.findFirst({ where: { id, sectionId: section.id, isDirectory: true } })) throw new UserFacingError("Remote-work category not found.");
    const data = { ...parsed.data, sectionId: section.id, isDirectory: true };
    const row = id ? await prisma.guideCategory.update({ where: { id }, data }) : await prisma.guideCategory.create({ data });
    savedId = row.id;
    await logActivity({ adminId: admin.id, action: id ? "remote.category.update" : "remote.category.create", entityType: "GuideCategory", entityId: row.id, metadata: { name: row.name } });
    revalidateHome();
  } catch (error) { return actionError(toUserMessage(error)); }
  if (!id) redirect(`/admin/remote-work/categories/${savedId}`);
  return actionOk("Category saved. Public pages update on their next load.");
}

export async function deleteRemoteCategory(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("taxonomy.manage");
  try {
    await prisma.$transaction(async (tx) => {
      const row = await tx.guideCategory.findFirst({ where: { id, isDirectory: true, section: { slug: "remote-work" } }, include: { _count: { select: { guides: true, relatedGuides: true, platforms: true } } } });
      if (!row) throw new UserFacingError("Category not found.");
      if (row._count.platforms || row._count.guides || row._count.relatedGuides) throw new UserFacingError("Move or unlink this category's platforms and guides first, or unpublish it instead.");
      await tx.guideCategory.delete({ where: { id } });
    }, { isolationLevel: "Serializable" });
    await logActivity({ adminId: admin.id, action: "remote.category.delete", entityType: "GuideCategory", entityId: id });
    revalidateHome();
    return actionOk("Category deleted.");
  } catch (error) { return actionError(toUserMessage(error)); }
}

export async function saveRemoteLanding(_prev: ActionResult | undefined, form: FormData): Promise<ActionResult> {
  const admin = await assertAdmin("taxonomy.manage");
  const parsed = landingSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return actionError("Check the landing-page fields.", fieldErrorsFromZod(parsed.error.issues));
  try {
    await prisma.section.update({ where: { slug: "remote-work" }, data: { directorySettings: parsed.data } });
    await logActivity({ adminId: admin.id, action: "remote.landing.update", entityType: "Section", metadata: { slug: "remote-work" } });
    revalidateHome();
    return actionOk("Remote Work landing page saved.");
  } catch (error) { return actionError(toUserMessage(error)); }
}
