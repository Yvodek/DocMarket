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
import { classSchema, sessionSchema } from "@/lib/admin/content-schema";
import { revalidateClasses } from "@/lib/admin/revalidate";

const FIELDS = [
  "title",
  "slug",
  "description",
  "category",
  "level",
  "durationMinutes",
  "price",
  "currency",
  "whatYouLearn",
  "requirements",
  "coverImageUrl",
  "instructorId",
  "featured",
  "seoTitle",
  "seoDescription",
] as const;

function priceToCents(price: string): number {
  if (!price) return 0;
  return Math.round(parseFloat(price) * 100);
}

export async function createClass(
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("classes.manage");
  const parsed = classSchema.safeParse(formObject(formData, FIELDS));
  if (!parsed.success) {
    return actionError("Please fix the highlighted fields.", fieldErrorsFromZod(parsed.error.issues));
  }
  let newId: string;
  try {
    const d = parsed.data;
    const cls = await prisma.class.create({
      data: {
        slug: await uniqueSlug("class", d.slug || d.title),
        title: d.title,
        description: d.description,
        category: d.category,
        level: d.level,
        durationMinutes: Number(d.durationMinutes),
        priceCents: priceToCents(d.price),
        currency: d.currency,
        whatYouLearn: d.whatYouLearn,
        requirements: d.requirements,
        coverImageUrl: d.coverImageUrl,
        instructorId: d.instructorId,
        featured: d.featured,
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
        status: "DRAFT",
      },
    });
    newId = cls.id;
    await logActivity({
      adminId: admin.id,
      action: "class.create",
      entityType: "Class",
      entityId: cls.id,
      metadata: { title: cls.title },
    });
  } catch (err) {
    return actionError(toUserMessage(err, "We couldn't create the class."));
  }
  redirect(`/admin/classes/${newId}`);
}

export async function updateClass(
  id: string,
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("classes.manage");
  const parsed = classSchema.safeParse(formObject(formData, FIELDS));
  if (!parsed.success) {
    return actionError("Please fix the highlighted fields.", fieldErrorsFromZod(parsed.error.issues));
  }
  try {
    const d = parsed.data;
    const current = await prisma.class.findUnique({ where: { id } });
    if (!current) throw new UserFacingError("Class not found.");

    let slug = current.slug;
    const desired = d.slug ? slugify(d.slug) : "";
    if (desired && desired !== current.slug) {
      slug = await uniqueSlug("class", desired, id);
    }

    const cls = await prisma.class.update({
      where: { id },
      data: {
        slug,
        title: d.title,
        description: d.description,
        category: d.category,
        level: d.level,
        durationMinutes: Number(d.durationMinutes),
        priceCents: priceToCents(d.price),
        currency: d.currency,
        whatYouLearn: d.whatYouLearn,
        requirements: d.requirements,
        coverImageUrl: d.coverImageUrl,
        instructorId: d.instructorId,
        featured: d.featured,
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
      },
    });
    await logActivity({
      adminId: admin.id,
      action: "class.update",
      entityType: "Class",
      entityId: id,
      metadata: { title: cls.title },
    });
    revalidateClasses(cls.slug);
    return actionOk("Class saved.");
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
    const cls = await prisma.class.update({ where: { id }, data: { status: to } });
    await logActivity({
      adminId: admin.id,
      action,
      entityType: "Class",
      entityId: id,
      metadata: { title: cls.title, status: to },
    });
    revalidateClasses(cls.slug);
    return actionOk(msg);
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function submitClassForReview(id: string): Promise<ActionResult> {
  return transition(id, "PENDING_REVIEW", "classes.manage", "class.submit", "Sent for review.");
}
export async function publishClass(id: string): Promise<ActionResult> {
  return transition(id, "PUBLISHED", "classes.manage", "class.publish", "Class published.");
}
export async function unpublishClass(id: string): Promise<ActionResult> {
  return transition(id, "UNPUBLISHED", "classes.manage", "class.unpublish", "Class hidden.");
}
export async function returnClassToDraft(id: string): Promise<ActionResult> {
  return transition(id, "DRAFT", "classes.manage", "class.return_draft", "Returned to draft.");
}
export async function archiveClass(id: string): Promise<ActionResult> {
  return transition(id, "ARCHIVED", "classes.manage", "class.archive", "Class archived.");
}

export async function deleteClass(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("classes.manage");
  try {
    const cls = await prisma.class.findUnique({
      where: { id },
      include: { _count: { select: { bookings: true } } },
    });
    if (!cls) throw new UserFacingError("Class not found.");
    if (cls._count.bookings > 0) {
      throw new UserFacingError(
        `This class has ${cls._count.bookings} booking(s). Archive it instead of deleting.`
      );
    }
    await prisma.class.delete({ where: { id } });
    await logActivity({
      adminId: admin.id,
      action: "class.delete",
      entityType: "Class",
      entityId: id,
      metadata: { title: cls.title },
    });
    revalidateClasses();
    return actionOk("Class deleted.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

// ---- Sessions ----

const SESSION_FIELDS = ["startsAt", "endsAt", "seats", "meetingUrl", "notes"] as const;

export async function addSession(
  classId: string,
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("classes.manage");
  const parsed = sessionSchema.safeParse(formObject(formData, SESSION_FIELDS));
  if (!parsed.success) {
    return actionError("Please fix the session fields.", fieldErrorsFromZod(parsed.error.issues));
  }
  try {
    const d = parsed.data;
    const cls = await prisma.class.findUnique({ where: { id: classId }, select: { slug: true } });
    if (!cls) throw new UserFacingError("Class not found.");
    await prisma.classSession.create({
      data: {
        classId,
        startsAt: new Date(d.startsAt),
        endsAt: d.endsAt ? new Date(d.endsAt) : null,
        seats: Number(d.seats),
        meetingUrl: d.meetingUrl,
        notes: d.notes,
      },
    });
    await logActivity({
      adminId: admin.id,
      action: "class.session_add",
      entityType: "Class",
      entityId: classId,
    });
    revalidateClasses(cls.slug);
    return actionOk("Session added.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function updateSession(
  sessionId: string,
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("classes.manage");
  const parsed = sessionSchema.safeParse(formObject(formData, SESSION_FIELDS));
  if (!parsed.success) {
    return actionError("Please fix the session fields.", fieldErrorsFromZod(parsed.error.issues));
  }
  try {
    const d = parsed.data;
    const existing = await prisma.classSession.findUnique({
      where: { id: sessionId },
      include: { class: { select: { slug: true } } },
    });
    if (!existing) throw new UserFacingError("Session not found.");
    if (Number(d.seats) < existing.seatsBooked) {
      throw new UserFacingError(
        `${existing.seatsBooked} seat(s) are already booked — set seats to at least that.`
      );
    }
    await prisma.classSession.update({
      where: { id: sessionId },
      data: {
        startsAt: new Date(d.startsAt),
        endsAt: d.endsAt ? new Date(d.endsAt) : null,
        seats: Number(d.seats),
        meetingUrl: d.meetingUrl,
        notes: d.notes,
      },
    });
    await logActivity({
      adminId: admin.id,
      action: "class.session_update",
      entityType: "ClassSession",
      entityId: sessionId,
    });
    revalidateClasses(existing.class.slug);
    return actionOk("Session saved.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function setSessionCancelled(
  sessionId: string,
  cancelled: boolean
): Promise<ActionResult> {
  const admin = await assertAdmin("classes.manage");
  try {
    const s = await prisma.classSession.update({
      where: { id: sessionId },
      data: { isCancelled: cancelled },
      include: { class: { select: { slug: true } } },
    });
    await logActivity({
      adminId: admin.id,
      action: cancelled ? "class.session_cancel" : "class.session_restore",
      entityType: "ClassSession",
      entityId: sessionId,
    });
    revalidateClasses(s.class.slug);
    return actionOk(cancelled ? "Session cancelled." : "Session restored.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function deleteSession(sessionId: string): Promise<ActionResult> {
  const admin = await assertAdmin("classes.manage");
  try {
    const s = await prisma.classSession.findUnique({
      where: { id: sessionId },
      include: { _count: { select: { bookings: true } }, class: { select: { slug: true } } },
    });
    if (!s) throw new UserFacingError("Session not found.");
    if (s._count.bookings > 0) {
      throw new UserFacingError("This session has bookings — cancel it instead of deleting.");
    }
    await prisma.classSession.delete({ where: { id: sessionId } });
    await logActivity({
      adminId: admin.id,
      action: "class.session_delete",
      entityType: "ClassSession",
      entityId: sessionId,
    });
    revalidateClasses(s.class.slug);
    return actionOk("Session deleted.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}
