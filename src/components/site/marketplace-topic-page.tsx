import { notFound } from "next/navigation";
import { MarketplaceDirectory, MarketplaceTopic } from "@/components/site/marketplace-directory";
import { getMarketplaceCategory } from "@/lib/marketplace";
import { marketplaceCategoryPath } from "@/lib/marketplace-config";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";
const types: Record<string,string> = { categories: "PLATFORM", niches: "NICHE", advertising: "ADVERTISING", research: "RESEARCH" };
type Params = Promise<{ area: string; slug: string }>;
export async function marketplaceTopicMetadata({ params }: { params: Params }) { const { area, slug } = await params; if (!types[area]) return {}; const c = await getMarketplaceCategory(slug, types[area]); if (!c) return {}; return { title: c.seoTitle || c.name, description: c.seoDescription || c.shortDescription || undefined, alternates: { canonical: c.canonicalUrl || marketplaceCategoryPath(c) }, openGraph: { title: c.ogTitle || c.seoTitle || c.name, description: c.ogDescription || c.seoDescription || c.shortDescription || undefined, images: c.socialImageUrl ? [c.socialImageUrl] : undefined } }; }
export async function MarketplaceTopicPage({ params, searchParams }: { params: Params; searchParams: Promise<Record<string,string|string[]|undefined>> }) {
 const {area,slug} = await params; if (!types[area]) notFound(); const c = await getMarketplaceCategory(slug, types[area]); if (!c) notFound();
 const sp = await searchParams; const filters = Object.fromEntries(Object.entries(sp).map(([key,value]) => [key, Array.isArray(value) ? value[0] : value]));
 return <><JsonLd data={breadcrumbJsonLd([{name:"Home",path:"/"},{name:"Marketplace",path:"/marketplace"},{name:c.name,path:marketplaceCategoryPath(c)}])} />{c.directoryType === "PLATFORM" ? <MarketplaceDirectory category={c} filters={filters} /> : <MarketplaceTopic category={c} />}</>;
}
