import { MarketplaceTopicPage, marketplaceTopicMetadata } from "@/components/site/marketplace-topic-page";
type Props = { params: Promise<{slug:string}>; searchParams: Promise<Record<string,string|string[]|undefined>> };
export async function generateMetadata({params}:Props) { return marketplaceTopicMetadata({params: Promise.resolve({area:"advertising", ...(await params)})}); }
export default async function Page({params,searchParams}:Props) { return <MarketplaceTopicPage params={Promise.resolve({area:"advertising", ...(await params)})} searchParams={searchParams} />; }
