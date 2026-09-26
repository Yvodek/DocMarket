import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RemoteDirectory } from "@/components/site/remote-directory";
import { getRemoteSection, type RemoteFilters } from "@/lib/remote-work";
import { readLanding } from "@/lib/remote-work-config";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";

export async function generateMetadata(): Promise<Metadata> {
  const section = await getRemoteSection();
  if (!section) return {};
  const content = readLanding(section.directorySettings);
  return { title: section.seoTitle || content.heroTitle, description: section.seoDescription || content.description, alternates: { canonical: "/remote-work" }, openGraph: { title: section.seoTitle || content.heroTitle, description: section.seoDescription || content.description, url: "/remote-work" } };
}
export default async function RemoteWorkPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const section = await getRemoteSection();
  if (!section) notFound();
  const sp = await searchParams;
  const filters = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])) as RemoteFilters;
  return <><JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: section.name, path: "/remote-work" }])} /><RemoteDirectory section={section} filters={filters} /></>;
}
