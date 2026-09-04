"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/auth/current-admin";
import {
  hashPassword,
  verifyPassword,
  passwordProblem,
} from "@/lib/auth/password";
import { destroyAllSessionsForAdmin, createSession } from "@/lib/auth/session";
import { headers } from "next/headers";
import { logActivity } from "@/lib/admin/audit";
import type { ActionResult } from "@/lib/admin/form";

export async function changePassword(
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next !== confirm) {
    return { ok: false, error: "The new passwords don't match." };
  }
  const weak = passwordProblem(next);
  if (weak) return { ok: false, error: weak };

  const row = await prisma.admin.findUnique({ where: { id: admin.id } });
  if (!row) redirect("/admin/login");

  if (!(await verifyPassword(current, row.passwordHash))) {
    return { ok: false, error: "Your current password is incorrect." };
  }
  if (await verifyPassword(next, row.passwordHash)) {
    return { ok: false, error: "Choose a password you haven't used before." };
  }

  await prisma.admin.update({
    where: { id: admin.id },
    data: {
      passwordHash: await hashPassword(next),
      mustChangePassword: false,
    },
  });
  await logActivity({
    adminId: admin.id,
    action: "admin.password_change",
    entityType: "Admin",
    entityId: admin.id,
  });

  // Invalidate every session (including this one) and mint a fresh one.
  await destroyAllSessionsForAdmin(admin.id);
  const head = await headers();
  await createSession(admin.id, {
    ip: head.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    userAgent: head.get("user-agent"),
  });

  redirect("/admin");
}
