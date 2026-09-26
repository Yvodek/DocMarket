import { notFound } from "next/navigation";
import { getProxyPlatform } from "@/lib/proxies";
import { PlatformProfile, platformMetadata } from "@/components/site/platform-profile";
export async function generateMetadata({ params }: { params: Promise<{ platform: string }> }) { const data = await getProxyPlatform((await params).platform); return data ? platformMetadata(data.platform, "proxies") : {}; }
export default async function Page({ params }: { params: Promise<{ platform: string }> }) { const data = await getProxyPlatform((await params).platform); if (!data) notFound(); return <PlatformProfile data={data} directory="proxies" />; }
