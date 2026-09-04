"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth/current-admin";
import { logActivity } from "@/lib/admin/audit";
import { toUserMessage } from "@/lib/admin/errors";
import {
  actionError,
  actionOk,
  fieldErrorsFromZod,
  type ActionResult,
} from "@/lib/admin/form";
import { revalidateHome } from "@/lib/admin/revalidate";

const optStr = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

const settingsSchema = z.object({
  siteName: z.string().trim().min(1, "Enter a site name.").max(60),
  tagline: optStr(200),
  contactEmail: optStr(160),
  contactPhone: optStr(40),
  telegramUrl: optStr(200),
  whatsappUrl: optStr(200),
  currency: z.string().trim().min(3).max(3).toUpperCase().default("USD"),
  senderName: optStr(80),
  senderEmail: optStr(160),
  seoTitle: optStr(70),
  seoDescription: optStr(180),
  analyticsId: optStr(80),
});

export async function updateSettings(
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("settings.manage");
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return actionError(
      "Please fix the highlighted fields.",
      fieldErrorsFromZod(parsed.error.issues)
    );
  }
  try {
    await prisma.settings.upsert({
      where: { id: "default" },
      update: { ...parsed.data },
      create: { id: "default", ...parsed.data },
    });
    await logActivity({
      adminId: admin.id,
      action: "settings.update",
      entityType: "Settings",
      entityId: "default",
    });
    revalidateHome();
    return actionOk("Settings saved.");
  } catch (err) {
    return actionError(toUserMessage(err, "We couldn't save your settings."));
  }
}
