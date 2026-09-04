import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assertAdmin, AuthError } from "@/lib/auth/current-admin";
import { getStorage, StorageKeys } from "@/lib/storage";
import { validateUpload } from "@/lib/storage/validation";
import { logActivity } from "@/lib/admin/audit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let adminId: string;
  try {
    adminId = (await assertAdmin("media.manage")).id;
  } catch (err) {
    const status = err instanceof AuthError ? err.status : 401;
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Unauthorized" },
      { status }
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Bad upload." }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ ok: false, error: "Choose an image." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const check = validateUpload("image", file.name, buffer);
  if (!check.ok) {
    return NextResponse.json({ ok: false, error: check.error }, { status: 400 });
  }

  try {
    const storage = getStorage();
    const key = StorageKeys.media(file.name, "library");
    await storage.put(key, buffer, {
      contentType: check.mimeType,
      cacheControl: "public, max-age=31536000, immutable",
    });
    const asset = await prisma.mediaAsset.create({
      data: {
        key,
        kind: "IMAGE",
        originalName: file.name.slice(0, 200),
        mimeType: check.mimeType,
        sizeBytes: buffer.length,
        folder: "library",
        uploadedByAdminId: adminId,
      },
    });
    await logActivity({
      adminId,
      action: "media.upload",
      entityType: "MediaAsset",
      entityId: asset.id,
    });
    return NextResponse.json({
      ok: true,
      message: "Image uploaded ✓",
      id: asset.id,
      url: storage.publicUrl(key),
    });
  } catch (err) {
    console.error("[media] upload failed:", err);
    return NextResponse.json(
      { ok: false, error: "We couldn't save that image." },
      { status: 500 }
    );
  }
}
