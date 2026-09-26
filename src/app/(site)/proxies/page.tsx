import { ProxyHub } from "@/components/site/proxy-hub";
import {getProxySection} from "@/lib/proxies";
export async function generateMetadata(){const s=await getProxySection();return {title:s?.seoTitle||"Proxies & Privacy",description:s?.seoDescription||s?.description,alternates:{canonical:"/proxies"}}}
export default ProxyHub;
