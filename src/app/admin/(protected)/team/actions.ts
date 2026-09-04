"use server";

import { randomBytes } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth/current-admin";
import { hashPassword } from "@/lib/auth/password";
import { normalizeRole, ADMIN_ROLES, ROLE_LABELS } from "@/lib/auth/roles";
import { destroyAllSessionsForAdmin } from "@/lib/auth/session";
import { logActivity } from "@/lib/admin/audit";
import { countActiveSuperAdmins } from "@/lib/admin/team";
import { toUserMessage, UserFacingError } from "@/lib/admin/errors";
import {
  actionError,
  actionOk,
  fieldErrorsFromZod,
  formObject,
  type ActionResult,
} from "@/lib/admin/form";

function tempPassword(): string {
  // Readable-ish temporary password: 3 groups + digits + symbol.
  const w = randomBytes(9).toString("base64url").replace(/[_-]/g, "");
  return `${w.slice(0, 4)}-${w.slice(4, 8)}-${w.slice(8, 12)}9!`;
}

const inviteSchema = z.object({
  name: z.string().trim().min(2, "Enter a name.").max(80),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email."),
  role: z.enum(ADMIN_ROLES),
});

export async function inviteAdmin(
  _prev: ActionResult<{ tempPassword: string; email: string }> | undefined,
  formData: FormData
): Promise<ActionResult<{ tempPassword: string; email: string }>> {
  const me = await assertAdmin("admins.manage");
  const parsed = inviteSchema.safeParse(
    formObject(formData, ["name", "email", "role"])
  );
  if (!parsed.success) {
    return actionError(
      "Please fix the highlighted fields.",
      fieldErrorsFromZod(parsed.error.issues)
    );
  }
  try {
    const { name, email, role } = parsed.data;
    const existing = await prisma.admin.findUnique({ where: { email } });
    if (existing) {
      return actionError("An admin with that email already exists.", {
        email: "Already in use.",
      });
    }
    const temp = tempPassword();
    const admin = await prisma.admin.create({
      data: {
        name,
        email,
        role,
        passwordHash: await hashPassword(temp),
        mustChangePassword: true,
        invitedByAdminId: me.id,
        isActive: true,
      },
    });
    await logActivity({
      adminId: me.id,
      action: "admin.invite",
      entityType: "Admin",
      entityId: admin.id,
      metadata: { email, role: ROLE_LABELS[role] },
    });
    return actionOk(
      `${name} added as ${ROLE_LABELS[role]}.`,
      { tempPassword: temp, email }
    );
  } catch (err) {
    return actionError(toUserMessage(err, "We couldn't add that admin."));
  }
}

export async function updateAdminRole(
  id: string,
  role: string
): Promise<ActionResult> {
  const me = await assertAdmin("admins.manage");
  try {
    if (!(ADMIN_ROLES as readonly string[]).includes(role)) {
      throw new UserFacingError("Unknown role.");
    }
    const target = await prisma.admin.findUnique({ where: { id } });
    if (!target) throw new UserFacingError("Admin not found.");

    if (
      normalizeRole(target.role) === "SUPER_ADMIN" &&
      role !== "SUPER_ADMIN" &&
      (await countActiveSuperAdmins(id)) === 0
    ) {
      throw new UserFacingError(
        "You can't remove the last Super Admin. Promote someone else first."
      );
    }

    await prisma.admin.update({ where: { id }, data: { role } });
    await logActivity({
      adminId: me.id,
      action: "admin.role_change",
      entityType: "Admin",
      entityId: id,
      metadata: { to: role },
    });
    return actionOk("Role updated.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function setAdminActive(
  id: string,
  isActive: boolean
): Promise<ActionResult> {
  const me = await assertAdmin("admins.manage");
  try {
    if (id === me.id && !isActive) {
      throw new UserFacingError("You can't deactivate your own account.");
    }
    const target = await prisma.admin.findUnique({ where: { id } });
    if (!target) throw new UserFacingError("Admin not found.");
    if (
      !isActive &&
      normalizeRole(target.role) === "SUPER_ADMIN" &&
      (await countActiveSuperAdmins(id)) === 0
    ) {
      throw new UserFacingError("You can't deactivate the last Super Admin.");
    }

    await prisma.admin.update({ where: { id }, data: { isActive } });
    if (!isActive) await destroyAllSessionsForAdmin(id);
    await logActivity({
      adminId: me.id,
      action: isActive ? "admin.activate" : "admin.deactivate",
      entityType: "Admin",
      entityId: id,
    });
    return actionOk(isActive ? "Account activated." : "Account deactivated and signed out.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function resetAdminPassword(
  id: string
): Promise<ActionResult<{ tempPassword: string; email: string }>> {
  const me = await assertAdmin("admins.manage");
  try {
    const target = await prisma.admin.findUnique({ where: { id } });
    if (!target) throw new UserFacingError("Admin not found.");
    const temp = tempPassword();
    await prisma.admin.update({
      where: { id },
      data: {
        passwordHash: await hashPassword(temp),
        mustChangePassword: true,
      },
    });
    await destroyAllSessionsForAdmin(id);
    await logActivity({
      adminId: me.id,
      action: "admin.password_reset",
      entityType: "Admin",
      entityId: id,
    });
    return actionOk("Temporary password created.", {
      tempPassword: temp,
      email: target.email,
    });
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function signOutAdminEverywhere(id: string): Promise<ActionResult> {
  const me = await assertAdmin("admins.manage");
  try {
    await destroyAllSessionsForAdmin(id);
    await logActivity({
      adminId: me.id,
      action: "admin.force_signout",
      entityType: "Admin",
      entityId: id,
    });
    return actionOk("Signed out of all devices.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}
