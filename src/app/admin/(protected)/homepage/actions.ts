"use server";
import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/auth/current-admin";
import { logActivity } from "@/lib/admin/audit";
import { revalidateHome } from "@/lib/admin/revalidate";
import { actionError,actionOk,fieldErrorsFromZod,type ActionResult } from "@/lib/admin/form";
import { featureSchema,homeConfigSchema,readHomeConfig } from "@/lib/homepage-config";
import { contentChoices } from "@/lib/homepage";
import { toUserMessage } from "@/lib/admin/errors";
import { z } from "zod";
export async function saveHomeConfig(_prev:ActionResult|undefined,fd:FormData):Promise<ActionResult>{
 const admin=await assertAdmin("settings.manage");
 try{
  const parsed=homeConfigSchema.safeParse(JSON.parse(String(fd.get("config")||"{}")));
  if(!parsed.success)return actionError("Check homepage settings.",fieldErrorsFromZod(parsed.error.issues));
  const existing=await prisma.homeFeature.findMany({select:{blockKey:true}});
  if(existing.some(p=>!parsed.data.blocks.some(b=>b.key===p.blockKey&&! ["hero","categories","channels","note"].includes(b.kind))))return actionError("Unpin items before removing their section.");
  await prisma.settings.upsert({where:{id:"default"},update:{homepageConfig:parsed.data},create:{id:"default",homepageConfig:parsed.data}});
  await logActivity({adminId:admin.id,action:"homepage.layout.publish",entityType:"Settings",entityId:"default"});revalidateHome();return actionOk("Homepage layout published.");
 }catch(e){return actionError(toUserMessage(e,"Unable to save homepage."));}
}
export async function saveFeature(_prev:ActionResult|undefined,fd:FormData):Promise<ActionResult>{
 const admin=await assertAdmin("settings.manage");
 const parsed=featureSchema.safeParse({...Object.fromEntries(fd.entries()),isActive:fd.get("isActive")==="on",isPublished:fd.get("isPublished")==="on",startsAt:fd.get("startsAt")||null,endsAt:fd.get("endsAt")||null});
 if(!parsed.success)return actionError("Check the highlighted fields.",fieldErrorsFromZod(parsed.error.issues));
 try{
  const {sourceId,...data}=parsed.data;
  const settings=await prisma.settings.findUnique({where:{id:"default"},select:{homepageConfig:true}});
  const block=readHomeConfig(settings?.homepageConfig).blocks.find(b=>b.key===data.blockKey);
  if(!block||["hero","categories","channels","note"].includes(block.kind))return actionError("Choose a content section.");
  if(data.sourceType!=="CUSTOM"&&!(await contentChoices({ids:[sourceId!],kind:data.sourceType})).length)return actionError("That source is not currently public. Publish or restore its content first.");
  const record={...data,guideId:data.sourceType==="GUIDE"?sourceId:null,platformId:data.sourceType==="PLATFORM"?sourceId:null,resourceId:data.sourceType==="RESOURCE"?sourceId:null,classId:data.sourceType==="CLASS"?sourceId:null,startsAt:data.startsAt?new Date(data.startsAt):null,endsAt:data.endsAt?new Date(data.endsAt):null};
  const id=String(fd.get("id")||"");
  const saved=id?await prisma.homeFeature.update({where:{id},data:record}):await prisma.homeFeature.create({data:record});
  await logActivity({adminId:admin.id,action:data.isPublished?"homepage.feature.publish":"homepage.feature.save",entityType:"HomeFeature",entityId:saved.id});revalidateHome();return actionOk("Homepage feature saved.");
 }catch(e){return actionError(toUserMessage(e,"Unable to save feature."));}
}
export async function changeFeature(id:string,operation:"unpin"|"publish"|"unpublish"):Promise<ActionResult>{
 const admin=await assertAdmin("settings.manage");
 if(!z.string().uuid().safeParse(id).success||!["unpin","publish","unpublish"].includes(operation))return actionError("Invalid action.");
 try{
  if(operation==="unpin")await prisma.homeFeature.delete({where:{id}});
  else await prisma.homeFeature.update({where:{id},data:{isPublished:operation==="publish"}});
  await logActivity({adminId:admin.id,action:`homepage.feature.${operation}`,entityType:"HomeFeature",entityId:id});revalidateHome();return actionOk("Homepage updated.");
 }catch(e){return actionError(toUserMessage(e,"Unable to update feature."));}
}
export async function reorderFeatures(ids:string[]):Promise<ActionResult>{
 const admin=await assertAdmin("settings.manage");
 if(!z.array(z.string().uuid()).max(1000).refine(v=>new Set(v).size===v.length).safeParse(ids).success)return actionError("Invalid order.");
 try{
  await prisma.$transaction(ids.map((id,index)=>prisma.homeFeature.update({where:{id},data:{priority:index+1}})));
  await logActivity({adminId:admin.id,action:"homepage.features.reorder",entityType:"HomeFeature",metadata:{count:ids.length}});revalidateHome();return actionOk("Priority order saved.");
 }catch(e){return actionError(toUserMessage(e,"Unable to reorder features."));}
}
export async function findHomeContent(q:string,type:string){await assertAdmin("settings.manage");return contentChoices({q:q.slice(0,150),kind:["GUIDE","PLATFORM","RESOURCE","CLASS"].includes(type)?type:"GUIDE"});}
