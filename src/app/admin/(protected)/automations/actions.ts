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
import { runAllAutomations } from "@/lib/automations";

const schema = z.object({
  autoExpireStaleBookings: z.coerce.boolean().default(false),
  autoPublishScheduled: z.coerce.boolean().default(false),
});

export async function updateAutomations(
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const admin = await assertAdmin("settings.manage");
  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return actionError(
      "Please fix the highlighted fields.",
      fieldErrorsFromZod(parsed.error.issues)
    );
  }
  try {
    await prisma.settings.upsert({
      where: { id: "default" },
      update: parsed.data,
      create: { id: "default", ...parsed.data },
    });
    await logActivity({
      adminId: admin.id,
      action: "automations.update",
      entityType: "Settings",
      entityId: "default",
    });
    return actionOk("Automation settings saved.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function runAutomationsNow(): Promise<ActionResult> {
  const admin = await assertAdmin("settings.manage");
  try {
    const r = await runAllAutomations();
    await logActivity({
      adminId: admin.id,
      action: "automations.run_now",
      entityType: "Settings",
      metadata: r,
    });
    return actionOk(
      `Done: ${r.expired} booking(s) expired, ${r.published} guide(s) published, ${r.reminders} reminder(s) sent.`
    );
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}
