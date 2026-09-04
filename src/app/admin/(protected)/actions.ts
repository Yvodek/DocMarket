"use server";

import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/current-admin";
import { destroyCurrentSession } from "@/lib/auth/session";
import { logActivity } from "@/lib/admin/audit";

export async function signOut(): Promise<void> {
  const admin = await getCurrentAdmin();
  if (admin) {
    await logActivity({
      adminId: admin.id,
      action: "admin.logout",
      entityType: "Admin",
      entityId: admin.id,
    });
  }
  await destroyCurrentSession();
  redirect("/admin/login");
}
