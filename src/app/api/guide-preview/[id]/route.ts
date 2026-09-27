import { prisma } from "@/lib/prisma";
import { getStorage } from "@/lib/storage";
import { saleVisibility } from "@/lib/guide-sales";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const offer = await prisma.guideDownload.findFirst({ where: { guideId: id, enabled: true, guide: saleVisibility } });
  if (!offer?.previewKey) return new Response("Not found", { status: 404 });
  const { stream } = await getStorage().get(offer.previewKey);
  return new Response(stream, { headers: { "Content-Type": "application/pdf", "Content-Disposition": 'inline; filename="preview.pdf"', "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "sandbox", "Referrer-Policy": "no-referrer" } });
}
