import { randomUUID } from "node:crypto";
import { PDFDocument } from "pdf-lib";
import { assertAdmin, AuthError } from "@/lib/auth/current-admin";
import { prisma } from "@/lib/prisma";
import { getStorage } from "@/lib/storage";
import { saleSchema } from "@/lib/guide-sales-config";
import { revalidatePath } from "next/cache";
export const runtime = "nodejs";
export async function POST(request: Request) {
  let stored: string[] = [];
  try {
    const admin = await assertAdmin("content.edit");
    if (!request.headers.get("origin") || request.headers.get("origin") !== new URL(request.url).origin) return Response.json({ error: "Invalid origin." }, { status: 403 });
    if (Number(request.headers.get("content-length")) > 4_200_000) return Response.json({ error: "Use a PDF smaller than 4 MB." }, { status: 413 });
    const data = await request.formData();
    const guideId = String(data.get("guideId") || "");
    const guide = await prisma.guide.findUnique({ where: { id: guideId } });
    if (!guide) return Response.json({ error: "Guide not found." }, { status: 404 });
    const input = saleSchema.safeParse({ priceCents: data.get("priceCents"), currency: data.get("currency"), enabled: data.get("enabled") === "on" });
    if (!input.success) return Response.json({ error: "Enter a positive price in minor units and a three-letter currency." }, { status: 400 });
    const current = await prisma.guideDownload.findUnique({ where: { guideId } });
    const file = data.get("file");
    let fileData = current ? { fileKey: current.fileKey, fileName: current.fileName, previewKey: current.previewKey } : null;
    if (file instanceof File && file.size) {
      if (file.size > 4_000_000 || !file.name.toLowerCase().endsWith(".pdf")) return Response.json({ error: "Upload a PDF up to 4 MB." }, { status: 400 });
      const bytes = Buffer.from(await file.arrayBuffer());
      if (bytes.subarray(0, 5).toString() !== "%PDF-") return Response.json({ error: "Invalid PDF." }, { status: 400 });
      const pdf = await PDFDocument.load(bytes);
      if (!pdf.getPageCount()) throw new Error("Empty PDF");
      const key = `private/guide-files/${guideId}/${randomUUID()}.pdf`;
      await getStorage().put(key, bytes, { contentType: "application/pdf" }); stored.push(key);
      let previewKey: string | null = null;
      if (pdf.getPageCount() > 1) {
        const preview = await PDFDocument.create();
        const [first] = await preview.copyPages(pdf, [0]); preview.addPage(first);
        previewKey = `private/guide-previews/${guideId}/${randomUUID()}.pdf`;
        await getStorage().put(previewKey, await preview.save(), { contentType: "application/pdf" }); stored.push(previewKey);
      }
      fileData = { fileKey: key, previewKey, fileName: file.name.replace(/[^a-zA-Z0-9._ -]/g, "_").slice(0, 150) };
    }
    if (!fileData) return Response.json({ error: "Choose a PDF first." }, { status: 400 });
    await prisma.$transaction(async tx => {
      await tx.guideDownload.upsert({ where: { guideId }, create: { guideId, ...fileData!, ...input.data }, update: { ...fileData!, ...input.data } });
      await tx.guide.update({ where: { id: guideId }, data: { isPaid: true } });
      await tx.auditLog.create({ data: { adminId: admin.id, action: "guide.download.save", entityType: "Guide", entityId: guideId, metadata: { priceCents: input.data.priceCents, currency: input.data.currency } } });
    });
    stored = []; revalidatePath(`/guides/${guide.slug}`); revalidatePath(`/admin/guides/${guideId}`);
    return Response.json({ ok: true });
  } catch (error) {
    for (const key of stored) await getStorage().delete(key).catch(() => {});
    return Response.json({ error: error instanceof AuthError ? error.message : "Unable to save. Use an unencrypted, valid PDF." }, { status: error instanceof AuthError ? error.status : 400 });
  }
}
