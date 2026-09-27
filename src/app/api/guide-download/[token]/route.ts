import { orderByToken } from "@/lib/guide-sales";
import { canDownload } from "@/lib/guide-sales-config";
import { getStorage } from "@/lib/storage";
export const dynamic = "force-dynamic";
export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const order = await orderByToken((await params).token);
  if (!order || !canDownload(order)) return new Response("Download not authorized", { status: 403, headers: { "Cache-Control": "no-store" } });
  const { stream } = await getStorage().get(order.fileKey);
  const name = order.fileName.replace(/[^a-zA-Z0-9._ -]/g, "_");
  return new Response(stream, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff" } });
}
