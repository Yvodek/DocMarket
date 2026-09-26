import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RemoteDirectory } from "@/components/site/remote-directory";
import { getRemoteCategory, getRemoteSection, type RemoteFilters } from "@/lib/remote-work";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await getRemoteCategory((await params).slug);
  if (!c) return {};
  return { title: c.seoTitle || c.name, description: c.seoDescription || c.shortDescription || undefined, alternates: { canonical: c.canonicalUrl || `/remote-work/categories/${c.slug}` }, openGraph: { title: c.ogTitle || c.seoTitle || c.name, description: c.ogDescription || c.seoDescription || c.shortDescription || undefined, images: c.socialImageUrl ? [c.socialImageUrl] : undefined } };
}
export default async function RemoteCategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const c = await getRemoteCategory((await params).slug);
  const section = await getRemoteSection();
  if (!c || !section) notFound();
  const sp = await searchParams;
  const filters = { ...Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])), category: c.slug } as RemoteFilters;
  return <><JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: section.name, path: "/remote-work" }, { name: c.name, path: `/remote-work/categories/${c.slug}` }])} /><RemoteDirectory section={section} category={c} filters={filters} /></>;
}
