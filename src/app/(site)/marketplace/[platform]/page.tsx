import { notFound } from "next/navigation";
import { getMarketplacePlatform } from "@/lib/marketplace";
import { PlatformProfile, platformMetadata } from "@/components/site/platform-profile";
export async function generateMetadata({ params }: { params: Promise<{ platform: string }> }) { const data = await getMarketplacePlatform((await params).platform); return data ? platformMetadata(data.platform, "marketplace") : {}; }
export default async function Page({ params }: { params: Promise<{ platform: string }> }) { const data = await getMarketplacePlatform((await params).platform); if (!data) notFound(); return <PlatformProfile data={data} directory="marketplace" />; }
