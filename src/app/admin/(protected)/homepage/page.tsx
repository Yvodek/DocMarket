import { requireAdmin } from "@/lib/auth/current-admin";
import { prisma } from "@/lib/prisma";
import { readHomeConfig,featureState } from "@/lib/homepage-config";
import { contentChoices } from "@/lib/homepage";
import { PageHeader,PageBody } from "@/components/admin/page-header";
import { HomepageManager } from "./manager";
export const metadata={title:"Homepage Manager"};
export default async function Page(){
 await requireAdmin("settings.manage");
 const [settings,features]=await Promise.all([prisma.settings.findUnique({where:{id:"default"}}),prisma.homeFeature.findMany({orderBy:[{priority:"asc"},{createdAt:"asc"},{id:"asc"}]})]);
 const ids=features.flatMap(f=>[f.guideId,f.platformId,f.resourceId,f.classId].filter((x):x is string=>!!x));
 const sources=ids.length?await contentChoices({ids}):[];
 const config=readHomeConfig(settings?.homepageConfig);
 if(!settings?.homepageConfig&&settings?.tagline)config.heroTitle=settings.tagline;
 const shown=new Set<string>();const counts=new Map<string,number>();
 for(const feature of features){const block=config.blocks.find(b=>b.key===feature.blockKey&&b.enabled);const sourceAvailable=feature.sourceType==="CUSTOM"||sources.some(s=>s.id===(feature.guideId||feature.platformId||feature.resourceId||feature.classId));if(block&&sourceAvailable&&featureState(feature)==="Live"&&(counts.get(block.key)||0)<block.limit){shown.add(feature.id);counts.set(block.key,(counts.get(block.key)||0)+1);}}
 return <><PageHeader title="Homepage Manager" description="Choose this week's focus. Pin content, plan dates, and arrange your homepage."/><PageBody><HomepageManager key={features.map(f=>f.id+f.updatedAt.toISOString()).join()+JSON.stringify(settings?.homepageConfig)} config={config} features={features.map(f=>({...f,startsAt:f.startsAt?.toISOString()||null,endsAt:f.endsAt?.toISOString()||null,createdAt:f.createdAt.toISOString(),updatedAt:f.updatedAt.toISOString(),state:featureState(f)==="Live"&&!shown.has(f.id)?"Not displayed (source, section or item limit)":featureState(f),sourceLabel:f.sourceType==="CUSTOM"?"Announcement":sources.find(s=>s.id===(f.guideId||f.platformId||f.resourceId||f.classId))?.title||"Source unavailable (hidden publicly)"}))}/></PageBody></>;
}
