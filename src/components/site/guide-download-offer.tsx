import { prisma } from "@/lib/prisma";
import { GuidePurchaseForm } from "./guide-purchase-form";
export async function GuideDownloadOffer({ guideId }: { guideId: string }) {
  const offer = await prisma.guideDownload.findUnique({ where: { guideId }, select: { enabled: true, previewKey: true, priceCents: true, currency: true } });
  if (!offer?.enabled) return null;
  const methods = await prisma.manualPaymentMethod.findMany({ where: { enabled: true }, orderBy: [{ displayOrder: "asc" }, { label: "asc" }], select: { id: true, label: true } });
  return <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-7"><h2 className="text-2xl font-semibold">Preview and get the full guide</h2><p className="text-ink-muted">The text on this page is a preview. The complete PDF is available after payment confirmation.</p>{offer.previewKey && <a href={`/api/guide-preview/${guideId}`} target="_blank" rel="noopener noreferrer" className="text-primary underline">Open first-page preview (PDF)</a>}<p className="text-xl font-semibold">{offer.currency} {(offer.priceCents / 100).toFixed(2)}</p>{methods.length ? <GuidePurchaseForm guideId={guideId} methods={methods}/> : <p>Purchases are not available yet. Please check back later.</p>}</section>;
}
