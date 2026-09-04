import { prisma } from "@/lib/prisma";
import { getStorage } from "@/lib/storage";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ key: string[] }> };

// Serves PUBLIC media (cover images, category art, banners). Only keys
// under `public/` are reachable here; anything private is refused. When
// STORAGE_DRIVER=s3 with a real CDN base URL, publicUrl() points straight
// at the CDN and this route isn't used.
export async function GET(_request: Request, ctx: Ctx) {
  const { key: parts } = await ctx.params;
  const key = parts.map(decodeURIComponent).join("/");

  if (!key.startsWith("public/") || key.includes("..")) {
    return new Response("Not found", { status: 404 });
  }

  const storage = getStorage();
  if (!(await storage.exists(key))) {
    return new Response("Not found", { status: 404 });
  }

  const asset = await prisma.mediaAsset.findUnique({
    where: { key },
    select: { mimeType: true },
  });

  const { stream, info } = await storage.get(key);
  return new Response(stream as ReadableStream, {
    headers: {
      "Content-Type": asset?.mimeType ?? info.contentType ?? "application/octet-stream",
      "Content-Length": String(info.size),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
