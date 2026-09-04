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
import { instructorSchema } from "@/lib/admin/content-schema";
import { revalidateClasses } from "@/lib/admin/revalidate";

const FIELDS = ["name", "slug", "bio", "avatarUrl", "expertise", "isActive"] as const;

export async function createInstructor(
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("instructors.manage");
  const parsed = instructorSchema.safeParse(formObject(formData, FIELDS));
  if (!parsed.success) {
    return actionError("Please fix the highlighted fields.", fieldErrorsFromZod(parsed.error.issues));
  }
  let newId: string;
  try {
    const d = parsed.data;
    const inst = await prisma.instructor.create({
      data: {
        slug: await uniqueSlug("instructor", d.slug || d.name),
        name: d.name,
        bio: d.bio,
        avatarUrl: d.avatarUrl,
        expertise: d.expertise,
        isActive: d.isActive,
      },
    });
    newId = inst.id;
    await logActivity({
      adminId: admin.id,
      action: "instructor.create",
      entityType: "Instructor",
      entityId: inst.id,
      metadata: { name: inst.name },
    });
  } catch (err) {
    return actionError(toUserMessage(err, "We couldn't create the instructor."));
  }
  redirect(`/admin/instructors/${newId}`);
}

export async function updateInstructor(
  id: string,
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("instructors.manage");
  const parsed = instructorSchema.safeParse(formObject(formData, FIELDS));
  if (!parsed.success) {
    return actionError("Please fix the highlighted fields.", fieldErrorsFromZod(parsed.error.issues));
  }
  try {
    const d = parsed.data;
    const current = await prisma.instructor.findUnique({ where: { id } });
    if (!current) throw new UserFacingError("Instructor not found.");

    let slug = current.slug;
    const desired = d.slug ? slugify(d.slug) : "";
    if (desired && desired !== current.slug) {
      slug = await uniqueSlug("instructor", desired, id);
    }

    const inst = await prisma.instructor.update({
      where: { id },
      data: {
        slug,
        name: d.name,
        bio: d.bio,
        avatarUrl: d.avatarUrl,
        expertise: d.expertise,
        isActive: d.isActive,
      },
    });
    await logActivity({
      adminId: admin.id,
      action: "instructor.update",
      entityType: "Instructor",
      entityId: id,
      metadata: { name: inst.name },
    });
    revalidateClasses();
    return actionOk("Instructor saved.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function deleteInstructor(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("instructors.manage");
  try {
    const inst = await prisma.instructor.findUnique({
      where: { id },
      include: { _count: { select: { classes: true } } },
    });
    if (!inst) throw new UserFacingError("Instructor not found.");
    if (inst._count.classes > 0) {
      throw new UserFacingError(
        `${inst._count.classes} class(es) are assigned to this instructor. Reassign them first.`
      );
    }
    await prisma.instructor.delete({ where: { id } });
    await logActivity({
      adminId: admin.id,
      action: "instructor.delete",
      entityType: "Instructor",
      entityId: id,
      metadata: { name: inst.name },
    });
    return actionOk("Instructor deleted.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}
