import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/current-admin";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { PROXY_GROUPS } from "@/lib/proxy-config";

export default async function Page() {
  await requireAdmin("content.view");
  const scope = { OR: [{ section: { slug: "proxies" } }, { categories: { some: { section: { slug: "proxies" }, directoryType: "PROXY_TYPE" } } }] };
  const [total, published, recent] = await Promise.all([
    prisma.platform.count({ where: scope }), prisma.platform.count({ where: { ...scope, status: "PUBLISHED" } }),
    prisma.platform.findMany({ where: scope, orderBy: { updatedAt: "desc" }, take: 10, select: { id: true, name: true, status: true } }),
  ]);
  return <><PageHeader title="Proxy CMS" description="Manage proxy providers, types, use cases and educational guides." /><PageBody className="space-y-7">
    <div className="grid gap-4 sm:grid-cols-2"><div className="rounded-xl border border-border bg-surface p-6"><p className="text-sm text-ink-muted">Proxy profiles</p><p className="mt-2 text-3xl font-semibold">{total}</p></div><div className="rounded-xl border border-border bg-surface p-6"><p className="text-sm text-ink-muted">Published profiles</p><p className="mt-2 text-3xl font-semibold">{published}</p></div></div>
    <nav className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[["Manage providers", "/admin/platforms?section=proxies"], ["Add provider", "/admin/platforms/new?section=proxies"], ...Object.entries(PROXY_GROUPS).map(([type, label]) => [label, `/admin/proxies/categories?type=${type}`]), ["Guides", "/admin/guides?section=proxies"], ["Landing page", "/admin/proxies/landing"], ["View Proxies", "/proxies"]].map(([label, href]) => <Link key={href} href={href} className="rounded-xl border border-border bg-surface p-5 font-medium hover:border-primary/50">{label}</Link>)}</nav>
    <section className="space-y-3"><h2 className="text-xl font-semibold">Recently updated</h2>{recent.map((p) => <Link key={p.id} href={`/admin/platforms/${p.id}`} className="flex justify-between gap-3 rounded-lg border border-border p-4"><span>{p.name}</span><span className="text-xs text-ink-muted">{p.status}</span></Link>)}</section>
  </PageBody></>;
}
