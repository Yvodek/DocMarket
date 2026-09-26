import { MarketplaceDirectory } from "@/components/site/marketplace-directory";
import { getMarketplaceSection } from "@/lib/marketplace";
import { readMarketplaceLanding } from "@/lib/marketplace-config";
export async function generateMetadata() { const s = await getMarketplaceSection(); if (!s) return {}; const c = readMarketplaceLanding(s.directorySettings); return { title: s.seoTitle || c.heroTitle, description: s.seoDescription || c.description, alternates: { canonical: "/marketplace" } }; }
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
 const sp = await searchParams; const filters = Object.fromEntries(Object.entries(sp).map(([key,value]) => [key, Array.isArray(value) ? value[0] : value]));
 return <MarketplaceDirectory filters={filters} />;
}
