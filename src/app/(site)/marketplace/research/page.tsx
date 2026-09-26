import { MarketplaceArea } from "@/components/site/marketplace-directory";
import { MARKETPLACE_TYPES } from "@/lib/marketplace-config";
export const metadata = { title: MARKETPLACE_TYPES.RESEARCH, alternates: { canonical: "/marketplace/research" } };
export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) { return <MarketplaceArea type="RESEARCH" page={(await searchParams).page} />; }
