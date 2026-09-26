import { MarketplaceArea } from "@/components/site/marketplace-directory";
import { MARKETPLACE_TYPES } from "@/lib/marketplace-config";
export const metadata = { title: MARKETPLACE_TYPES.ADVERTISING, alternates: { canonical: "/marketplace/advertising" } };
export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) { return <MarketplaceArea type="ADVERTISING" page={(await searchParams).page} />; }
