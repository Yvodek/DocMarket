import { z } from "zod";
import { brand } from "@/lib/config/brand";
import { imageUrl } from "@/lib/remote-work-config";
export function safeHomeUrl(value: string) {
  if (!value || /[\s\\\u0000-\u001f]/.test(value)) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return !/^\/(admin|api)(\/|$)/.test(value);
  try { const u = new URL(value); return u.protocol === "https:" && !u.username && !u.password; } catch {return false;}
}
const destination = z.string().trim().max(2000).refine(v => !v || safeHomeUrl(v), "Use a public /path or a complete HTTPS URL.");
export const BLOCK_KINDS = {hero:"Search hero",featured:"Featured content",categories:"Categories",guides:"Trending guides",remote:"Remote work platforms",marketplace:"Marketplace highlights",resources:"New resources",recent:"Recently added guides",classes:"Classes",channels:"Join our channels",note:"Information note"} as const;
export const blockSchema = z.object({key:z.string().regex(/^[a-z0-9-]+$/).max(60),kind:z.enum(["hero","featured","categories","guides","remote","marketplace","resources","recent","classes","channels","note"]),title:z.string().trim().max(160),description:z.string().trim().max(1000),enabled:z.boolean(),layout:z.enum(["hero","cards","carousel"]),limit:z.number().int().min(1).max(24)});
export const homeConfigSchema = z.object({
  heroTitle:z.string().trim().min(1).max(200),heroDescription:z.string().trim().max(1000),searchHints:z.array(z.string().trim().min(1).max(80)).max(12),
  heroButtons:z.array(z.object({text:z.string().trim().min(1).max(60),href:destination.refine(Boolean,"Enter a destination.")})).max(3),
  blocks:z.array(blockSchema).min(1).max(25).refine(items=>new Set(items.map(i=>i.key)).size===items.length,"Section keys must be unique.").refine(items=>items.filter(i=>i.kind==="hero").length<=1 && items.filter(i=>i.kind==="channels").length<=1,"Use only one search hero and one channel section.")
});
export type HomeConfig = z.infer<typeof homeConfigSchema>;
export type HomeBlock = z.infer<typeof blockSchema>;
export const DEFAULT_HOME: HomeConfig = {
 heroTitle:brand.tagline,heroDescription:brand.description,searchHints:[],heroButtons:[{text:"Explore guides",href:"/guides"},{text:"Find online work",href:"/remote-work"},{text:"Book a class",href:"/classes"}],
 blocks:[
  {key:"hero",kind:"hero",title:"",description:"",enabled:true,layout:"cards",limit:6},
  {key:"featured",kind:"featured",title:"Featured this week",description:"Explore useful opportunities, guides and resources.",enabled:true,layout:"hero",limit:6},
  {key:"categories",kind:"categories",title:"Where do you want to start?",description:"Pick a topic and we will walk you through it, step by step.",enabled:true,layout:"cards",limit:24},
  {key:"guides",kind:"guides",title:"Trending guides",description:"",enabled:true,layout:"cards",limit:6},
  {key:"remote",kind:"remote",title:"Legitimate online work opportunities",description:"Explore requirements, application steps and preparation guides.",enabled:true,layout:"cards",limit:6},
  {key:"marketplace",kind:"marketplace",title:"Marketplace highlights",description:"",enabled:false,layout:"cards",limit:6},
  {key:"resources",kind:"resources",title:"New resources",description:"",enabled:false,layout:"cards",limit:6},
  {key:"classes",kind:"classes",title:"Popular classes",description:"",enabled:true,layout:"cards",limit:4},
  {key:"recent",kind:"recent",title:"Recently published",description:"",enabled:true,layout:"cards",limit:6},
  {key:"channels",kind:"channels",title:"",description:"",enabled:true,layout:"cards",limit:6},
  {key:"note",kind:"note",title:"",description:brand.name+" provides educational guidance. Always confirm details with the official provider.",enabled:true,layout:"cards",limit:6}
 ]
};
export function readHomeConfig(value: unknown): HomeConfig { const result=homeConfigSchema.safeParse(value);return result.success?result.data:structuredClone(DEFAULT_HOME); }
const optionalText=(max:number)=>z.string().trim().max(max).optional().transform(v=>v||null);
export const featureSchema=z.object({
 blockKey:z.string().min(1).max(60),sourceType:z.enum(["CUSTOM","GUIDE","PLATFORM","RESOURCE","CLASS"]),sourceId:z.string().max(100).optional(),
 title:optionalText(180),description:optionalText(1000),imageUrl,ctaText:z.string().trim().min(1).max(80),ctaUrl:destination.optional().transform(v=>v||null),
 priority:z.coerce.number().int().min(1).max(100000),isActive:z.boolean(),isPublished:z.boolean(),
 startsAt:z.string().datetime().nullable(),endsAt:z.string().datetime().nullable()
}).superRefine((v,ctx)=>{
 if(v.sourceType!=="CUSTOM"&&!v.sourceId)ctx.addIssue({code:"custom",path:["sourceId"],message:"Choose existing content."});
 if(v.sourceType==="CUSTOM"&&(!v.title||!v.ctaUrl))ctx.addIssue({code:"custom",path:["title"],message:"Announcements need a title and CTA destination."});
 if(v.startsAt&&v.endsAt&&new Date(v.endsAt)<=new Date(v.startsAt))ctx.addIssue({code:"custom",path:["endsAt"],message:"End must be after start."});
});
export type HomeCard = {id:string;contentKey?:string;title:string;description:string;imageUrl:string|null;href:string;ctaText:string;label:string;details?:string};
export function featureState(row:{isPublished:boolean;isActive:boolean;startsAt:Date|null;endsAt:Date|null},now=new Date()){
 if(!row.isPublished)return "Draft";if(!row.isActive)return "Inactive";if(row.endsAt&&row.endsAt<=now)return "Expired";if(row.startsAt&&row.startsAt>now)return "Scheduled";return "Live";
}
