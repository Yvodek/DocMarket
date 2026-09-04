"use server";

import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth/current-admin";
import { getStorage } from "@/lib/storage";
import { logActivity } from "@/lib/admin/audit";
import { toUserMessage, UserFacingError } from "@/lib/admin/errors";
import { actionError, actionOk, type ActionResult } from "@/lib/admin/form";

export async function updateMediaAlt(
  id: string,
  alt: string
): Promise<ActionResult> {
  await assertAdmin("media.manage");
  try {
    await prisma.mediaAsset.update({
      where: { id },
      data: { alt: alt.trim().slice(0, 200) || null },
    });
    return actionOk("Alt text saved.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}

export async function deleteMediaAsset(id: string): Promise<ActionResult> {
  const admin = await assertAdmin("media.manage");
  try {
    const asset = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) throw new UserFacingError("Image not found.");

    // Warn if the URL is referenced by content.
    const url = getStorage().publicUrl(asset.key) ?? "";
    if (url) {
      const [g, p, c] = await Promise.all([
        prisma.guide.count({ where: { OR: [{ featuredImageUrl: url }] } }),
        prisma.platform.count({ where: { logoUrl: url } }),
        prisma.class.count({ where: { coverImageUrl: url } }),
      ]);
      const total = g + p + c;
      if (total > 0) {
        throw new UserFacingError(
          `This image is used in ${total} place(s). Remove it there first.`
        );
      }
    }

    await getStorage().delete(asset.key).catch(() => {});
    await prisma.mediaAsset.delete({ where: { id } });
    await logActivity({
      adminId: admin.id,
      action: "media.delete",
      entityType: "MediaAsset",
      entityId: id,
    });
    return actionOk("Image deleted.");
  } catch (err) {
    return actionError(toUserMessage(err));
  }
}
