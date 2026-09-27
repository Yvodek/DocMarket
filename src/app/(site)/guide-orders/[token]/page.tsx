import { notFound } from "next/navigation";
import { orderByToken } from "@/lib/guide-sales";
import { canDownload } from "@/lib/guide-sales-config";
import { Container } from "@/components/ui/container";
import { PaymentReferenceForm } from "@/components/site/guide-purchase-form";
export const dynamic = "force-dynamic";
export const metadata = { title: "Guide order", robots: { index: false, follow: false }, referrer: "no-referrer" as const };
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params, order = await orderByToken(token);
  if (!order) notFound();
  const method = order.methodSnapshot as Record<string, string | null>;
  const expired = order.expiresAt < new Date() && order.status === "PENDING";
  return <Container className="max-w-2xl space-y-6 py-12"><h1 className="text-3xl font-semibold">{order.title}</h1><p>Order reference: <strong>{order.id}</strong></p><p className="text-xl">{order.currency} {(order.amountCents / 100).toFixed(2)}</p><p>Status: <strong>{expired ? "EXPIRED" : order.status}</strong></p><p className="rounded-lg border border-border p-4">Bookmark this private page to check approval and download your guide. Anyone with this link can access your order. Email delivery is not yet enabled.</p>{canDownload(order) ? <a className="inline-flex rounded-full bg-primary px-6 py-3 font-semibold text-black" href={`/api/guide-download/${token}`}>Download full guide</a> : expired ? <p>This payment request expired. Start a new order before paying.</p> : <><section className="space-y-3 rounded-xl border border-border p-5"><h2 className="text-xl font-semibold">{method.label}</h2><p className="break-all">Pay to: {method.destination}</p>{method.account && <p className="break-all">Account: {method.account}</p>}{method.network && <p>Coin / network: {method.network}</p>}{method.instructions && <p className="whitespace-pre-wrap">{method.instructions}</p>}<p>Include the order reference where your payment method allows it. Pay the displayed amount and currency; contact support before paying if currency conversion is needed.</p></section>{order.status === "PENDING" ? <PaymentReferenceForm token={token}/> : <p>{order.status === "SUBMITTED" ? "Your payment is awaiting admin verification. Refresh this page to check its status." : "Access is not approved. Contact support with your order reference."}</p>}</>}</Container>;
}
