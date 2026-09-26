import {z} from "zod";
export function videoEmbed(value:string|null|undefined):string|null{
 if(!value)return null;
 try{const u=new URL(value);if(u.protocol!=="https:"||u.username||u.password)return null;
 if(["www.youtube.com","youtube.com","youtu.be","www.youtube-nocookie.com"].includes(u.hostname)){
 const id=u.hostname==="youtu.be"?u.pathname.slice(1):u.pathname.startsWith("/embed/")?u.pathname.slice(7):u.searchParams.get("v");
 return id&&/^[a-zA-Z0-9_-]{11}$/.test(id)?`https://www.youtube-nocookie.com/embed/${id}`:null;
 }
 if(["vimeo.com","www.vimeo.com","player.vimeo.com"].includes(u.hostname)){const id=u.pathname.replace(/^\/video\//,"/").slice(1);return /^\d+$/.test(id)?`https://player.vimeo.com/video/${id}`:null;}
 }catch{}return null;
}
export function safeRelatedUrl(value:string){try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password;}catch{return /^\/(?!\/)[a-zA-Z0-9/_?=&%#.-]+$/.test(value);}}
export const relatedLinkSchema=z.array(z.object({title:z.string().trim().min(1).max(120),url:z.string().trim().max(2000).refine(safeRelatedUrl,"Enter a public /path or HTTPS URL.")})).max(30);
export const guideExtrasSchema={
 guideTypeId:z.string().optional().transform(v=>v||null),
 preparationTips:z.string().trim().max(20000).optional().transform(v=>v||null),
 videoUrl:z.string().trim().max(2000).optional().refine(v=>!v||!!videoEmbed(v),"Use a YouTube or Vimeo video URL, not embed HTML.").transform(v=>v||null),
 relatedLinks:z.string().optional().transform((v,ctx)=>{try{const parsed=relatedLinkSchema.safeParse(JSON.parse(v||"[]"));if(parsed.success)return parsed.data;}catch{}ctx.addIssue({code:"custom",message:"Add valid titled resource links (maximum 30)."});return z.NEVER;})
};
export function readRelatedLinks(value:unknown){const p=relatedLinkSchema.safeParse(value);return p.success?p.data:[];}
