import Link from "next/link";
import { requireAdmin } from "@/lib/auth/current-admin";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/admin/ui";
import { PageBody, PageHeader } from "@/components/admin/page-header";
import { PaymentMethodEditor, OrderReviewForm } from "@/components/admin/guide-sale-forms";
export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdmin("settings.manage");
  const page = Math.max(1, Math.min(10000, Number((await searchParams).page) || 1));
  const [methods, orders] = await Promise.all([prisma.manualPaymentMethod.findMany({ orderBy: [{ displayOrder: "asc" }, { label: "asc" }] }), prisma.guideOrder.findMany({ orderBy: { createdAt: "desc" }, take: 30, skip: (Math.floor(page) - 1) * 30 })]);
  return <><PageHeader title="Guide sales & payment instructions" description="Manage payment details and verify received payments before unlocking private files."/><PageBody className="space-y-8"><section className="space-y-4"><h2 className="text-2xl font-semibold">Guide orders</h2>{!orders.length && <p>No orders yet.</p>}<div className="grid gap-4 lg:grid-cols-2">{orders.map(o => <Card key={o.id} className="space-y-3"><h3 className="font-semibold">{o.title}</h3><p className="break-all text-sm">{o.id}</p><p>{o.name} · {o.email}</p><p>{o.currency} {(o.amountCents / 100).toFixed(2)} · {o.status}</p><p className="break-all">Submitted reference: {o.paymentReference || "Not submitted"}</p><p>Method: {(o.methodSnapshot as { label?: string }).label}</p>{["SUBMITTED", "CONFIRMED"].includes(o.status) && <OrderReviewForm id={o.id} confirmed={o.status === "CONFIRMED"}/>}</Card>)}</div><nav className="flex gap-5">{page > 1 && <Link href={`?page=${page - 1}`}>Previous</Link>}{orders.length === 30 && <Link href={`?page=${page + 1}`}>Next</Link>}</nav></section><section className="space-y-4"><h2 className="text-2xl font-semibold">Payment methods</h2><p>These are manual payment instructions, not automatic payment integrations. Enter receiving details only; never enter wallet private keys or seed phrases.</p><div className="grid gap-5 lg:grid-cols-2">{methods.map(m => <PaymentMethodEditor key={m.id} method={m}/>)}<PaymentMethodEditor/></div></section></PageBody></>;
}
