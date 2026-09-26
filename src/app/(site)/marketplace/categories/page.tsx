import { MarketplaceArea } from "@/components/site/marketplace-directory";
import { MARKETPLACE_TYPES } from "@/lib/marketplace-config";
export const metadata = { title: MARKETPLACE_TYPES.PLATFORM, alternates: { canonical: "/marketplace/categories" } };
export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) { return <MarketplaceArea type="PLATFORM" page={(await searchParams).page} />; }
