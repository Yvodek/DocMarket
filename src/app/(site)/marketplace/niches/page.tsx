import { MarketplaceArea } from "@/components/site/marketplace-directory";
import { MARKETPLACE_TYPES } from "@/lib/marketplace-config";
export const metadata = { title: MARKETPLACE_TYPES.NICHE, alternates: { canonical: "/marketplace/niches" } };
export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) { return <MarketplaceArea type="NICHE" page={(await searchParams).page} />; }
