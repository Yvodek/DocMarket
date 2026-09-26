"use server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {assertAdmin} from "@/lib/auth/current-admin";
import {getPlatformGuides} from "@/lib/platform-guides";
import {actionOk,actionError,type ActionResult} from "@/lib/admin/form";
import {logActivity} from "@/lib/admin/audit";
import {revalidateHome} from "@/lib/admin/revalidate";
import {toUserMessage} from "@/lib/admin/errors";
export async function savePlatformGuideOrder(platformId:string,ids:string[]):Promise<ActionResult>{
 const admin=await assertAdmin("content.edit");if(!z.array(z.string().uuid()).max(2000).refine(v=>new Set(v).size===v.length).safeParse(ids).success)return actionError("Invalid guide order.");
 try{const linked=await getPlatformGuides(platformId,true);if(ids.length!==linked.length||ids.some(id=>!linked.some(g=>g.id===id)))return actionError("The guide list changed. Reload before reordering.");await prisma.$transaction(ids.map((id,displayOrder)=>prisma.guide.update({where:{id},data:{displayOrder}})));await logActivity({adminId:admin.id,action:"platform.guides.reorder",entityType:"Platform",entityId:platformId});revalidateHome();return actionOk("Guide order saved.");}catch(e){return actionError(toUserMessage(e));}
}
export async function setGuideFeatured(id:string,featured:boolean):Promise<ActionResult>{const admin=await assertAdmin("content.edit");try{await prisma.guide.update({where:{id},data:{featured:featured===true}});await logActivity({adminId:admin.id,action:"guide.feature",entityType:"Guide",entityId:id});revalidateHome();return actionOk("Featured guide updated.");}catch(e){return actionError(toUserMessage(e));}}
export async function savePreparationHeading(platformId:string,heading:string):Promise<ActionResult>{const admin=await assertAdmin("content.edit");const value=z.string().trim().min(1).max(100).safeParse(heading);if(!value.success)return actionError("Enter a heading up to 100 characters.");try{await prisma.platform.update({where:{id:platformId},data:{preparationHeading:value.data}});await logActivity({adminId:admin.id,action:"platform.guide_heading",entityType:"Platform",entityId:platformId});revalidateHome();return actionOk("Guide section heading saved.");}catch(e){return actionError(toUserMessage(e));}}
