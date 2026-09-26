import { notFound } from "next/navigation";
import { getRemotePlatform } from "@/lib/remote-work";
import { PlatformProfile, platformMetadata } from "@/components/site/platform-profile";
export async function generateMetadata({ params }: { params: Promise<{ platform: string }> }) {
  const data = await getRemotePlatform((await params).platform);
  return data ? platformMetadata(data.platform) : {};
}
export default async function Page({ params }: { params: Promise<{ platform: string }> }) {
  const data = await getRemotePlatform((await params).platform);
  if (!data) notFound();
  return <PlatformProfile data={data} />;
}
