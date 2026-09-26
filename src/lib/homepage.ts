import { prisma } from "@/lib/prisma";
import type { Prisma, HomeFeature } from "@/generated/prisma/client";
import { readHomeConfig, safeHomeUrl, type HomeCard, type HomeConfig } from "@/lib/homepage-config";
import { REMOTE_PUBLIC } from "@/lib/remote-work";
import { MARKETPLACE_PUBLIC } from "@/lib/marketplace";
import { PROXY_PUBLIC } from "@/lib/proxies";
const activeSection: Prisma.SectionWhereInput={isActive:true,OR:[{parentId:null},{parent:{isActive:true}}]};
const publicPlatform: Prisma.PlatformWhereInput={AND:[{section:activeSection},{OR:[REMOTE_PUBLIC,MARKETPLACE_PUBLIC,PROXY_PUBLIC,{status:"PUBLISHED",section:{slug:{notIn:["remote-work","marketplace","proxies"]}}}]}]};
export type ContentChoice=HomeCard & {type:"GUIDE"|"PLATFORM"|"RESOURCE"|"CLASS"};
export async function contentChoices({q,ids,kind,mode}:{q?:string;ids?:string[];kind?:string;mode?:"remote"|"marketplace"|"recent"}={}):Promise<ContentChoice[]> {
 const common={...(ids?{id:{in:ids}}:{} )};
 const text=q?{contains:q.slice(0,150),mode:"insensitive" as const}:undefined;
 const take=ids?undefined:30;
 const [guides,platforms,resources,classes]=await Promise.all([
  !kind||kind==="GUIDE"?prisma.guide.findMany({where:{...common,status:"PUBLISHED",section:activeSection,...(text?{title:text}:{})},take,orderBy:mode==="recent"?[{publishedAt:"desc"},{id:"asc"}]:[{featured:"desc"},{viewCount:"desc"},{publishedAt:"desc"}],select:{id:true,slug:true,title:true,shortDescription:true,featuredImageUrl:true,difficulty:true,readingMinutes:true,isPaid:true,section:{select:{name:true}}}}):[],
  !kind||kind==="PLATFORM"?prisma.platform.findMany({where:{AND:[publicPlatform,...(mode==="remote"?[REMOTE_PUBLIC]:mode==="marketplace"?[MARKETPLACE_PUBLIC]:[])],...common,...(text?{name:text}:{})},take,orderBy:[{featured:"desc"},{viewCount:"desc"},{updatedAt:"desc"}],select:{id:true,slug:true,name:true,tagline:true,coverImageUrl:true,logoUrl:true,section:{select:{slug:true,name:true}}}}):[],
  !kind||kind==="RESOURCE"?prisma.resource.findMany({where:{...common,status:"PUBLISHED",...(text?{name:text}:{})},take,orderBy:[{updatedAt:"desc"},{id:"asc"}],select:{id:true,slug:true,name:true,description:true,category:true}}):[],
  !kind||kind==="CLASS"?prisma.class.findMany({where:{...common,status:"PUBLISHED",...(text?{title:text}:{})},take,orderBy:[{featured:"desc"},{ratingAvg:"desc"},{id:"asc"}],select:{id:true,slug:true,title:true,description:true,coverImageUrl:true,durationMinutes:true,priceCents:true,currency:true,ratingAvg:true,ratingCount:true,instructor:{select:{name:true}}}}):[]
 ]);
 return [
 ...guides.map(g=>({id:g.id,type:"GUIDE" as const,title:g.title,description:g.shortDescription||"",imageUrl:g.featuredImageUrl,href:`/guides/${g.slug}`,ctaText:"Read guide",label:g.section.name,details:[g.isPaid?"Paid":"Free",g.difficulty.toLowerCase(),g.readingMinutes?`${g.readingMinutes} min`:null].filter(Boolean).join(" | ")})),
 ...platforms.map(p=>({id:p.id,type:"PLATFORM" as const,title:p.name,description:p.tagline||"",imageUrl:p.coverImageUrl||p.logoUrl,href:`/${p.section.slug}/${p.slug}`,ctaText:"Explore platform",label:p.section.name})),
 ...resources.map(r=>({id:r.id,type:"RESOURCE" as const,title:r.name,description:r.description||"",imageUrl:null,href:`/resources?q=${encodeURIComponent(r.name)}`,ctaText:"View resource",label:r.category.replaceAll("_"," ")})),
 ...classes.map(c=>({id:c.id,type:"CLASS" as const,title:c.title,description:c.description,imageUrl:c.coverImageUrl,href:`/classes/${c.slug}`,ctaText:"View class",label:"Training",details:[c.instructor?.name,`${c.durationMinutes} min`,c.priceCents?new Intl.NumberFormat("en-US",{style:"currency",currency:c.currency}).format(c.priceCents/100):"Free",c.ratingCount?`${c.ratingAvg.toFixed(1)} / 5`:null].filter(Boolean).join(" | ")}))
 ] satisfies ContentChoice[];
}
export async function resolveFeatures(rows:HomeFeature[]) {
 const ids=rows.flatMap(r=>[r.guideId,r.platformId,r.resourceId,r.classId].filter((id):id is string=>!!id));
 const choices=ids.length?await contentChoices({ids}):[];
 return rows.flatMap(row=>{
  const source=choices.find(c=>c.type===row.sourceType&&c.id===(row.guideId||row.platformId||row.resourceId||row.classId));
  if(row.sourceType!=="CUSTOM"&&!source)return [];
  const href=row.ctaUrl||source?.href||"";
  if(!safeHomeUrl(href))return [];
  return [{blockKey:row.blockKey,card:{id:row.id,title:row.title||source?.title||"",description:row.description||source?.description||"",imageUrl:row.imageUrl||source?.imageUrl||null,href,ctaText:row.ctaText,label:source?.label||"Announcement",details:source?.details} satisfies HomeCard}];
 });
}
export async function getHomepage(configOverride?:HomeConfig,preview=false) {
 const row=await prisma.settings.findUnique({where:{id:"default"},select:{homepageConfig:true,tagline:true}});
 const config=configOverride||readHomeConfig(row?.homepageConfig);
 if(!configOverride&&!row?.homepageConfig&&row?.tagline)config.heroTitle=row.tagline;
 const now=new Date();
 const [pins,sections,guides,recent,remote,marketplace,resources,classes]=await Promise.all([
  prisma.homeFeature.findMany({where:preview?{}:{isPublished:true,isActive:true,AND:[{OR:[{startsAt:null},{startsAt:{lte:now}}]},{OR:[{endsAt:null},{endsAt:{gt:now}}]}]},orderBy:[{priority:"asc"},{createdAt:"asc"},{id:"asc"}]}),
  prisma.section.findMany({where:{...activeSection,parentId:null},orderBy:[{displayOrder:"asc"},{name:"asc"}],select:{id:true,slug:true,name:true,tagline:true}}),
  contentChoices({kind:"GUIDE"}),contentChoices({kind:"GUIDE",mode:"recent"}),contentChoices({kind:"PLATFORM",mode:"remote"}),contentChoices({kind:"PLATFORM",mode:"marketplace"}),contentChoices({kind:"RESOURCE"}),contentChoices({kind:"CLASS"})
 ]);
 const resolved=await resolveFeatures(pins);
 const fallback={featured:[...guides.slice(0,3),...remote.slice(0,3),...resources.slice(0,2)],guides,recent,remote,marketplace,resources,classes};
 const blocks=config.blocks.map(block=>{
  const manual=resolved.filter(p=>p.blockKey===block.key).map(p=>p.card);
  const auto=block.kind in fallback?fallback[block.kind as keyof typeof fallback]:[];
  return {...block,cards:(manual.length?manual:auto).slice(0,block.limit)};
 });
 return {config,blocks,sections};
}
