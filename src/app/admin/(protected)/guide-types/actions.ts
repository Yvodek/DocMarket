"use server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {assertAdmin} from "@/lib/auth/current-admin";
import {actionOk,actionError,type ActionResult} from "@/lib/admin/form";
import {logActivity} from "@/lib/admin/audit";
import {revalidateHome} from "@/lib/admin/revalidate";
import {slugify} from "@/lib/admin/slug";
import {toUserMessage} from "@/lib/admin/errors";
export async function saveGuideType(_previous:ActionResult|undefined,fd:FormData):Promise<ActionResult>{
 const admin=await assertAdmin("taxonomy.manage");const parsed=z.object({name:z.string().trim().min(2).max(80),group:z.enum(["PREPARATION","OTHER"]),displayOrder:z.coerce.number().int().min(0).max(10000)}).safeParse(Object.fromEntries(fd.entries()));
 if(!parsed.success)return actionError("Enter a name, group and valid order.");
 try{const id=String(fd.get("id")||"");const data={...parsed.data,slug:slugify(parsed.data.name)};if(!data.slug)return actionError("Use a name containing letters or numbers.");const row=id?await prisma.guideType.update({where:{id},data}):await prisma.guideType.create({data});await logActivity({adminId:admin.id,action:"guide_type.save",entityType:"GuideType",entityId:row.id});revalidateHome();return actionOk("Guide type saved.");}catch(e){return actionError(toUserMessage(e));}
}
export async function deleteGuideType(id:string):Promise<ActionResult>{const admin=await assertAdmin("taxonomy.manage");try{await prisma.guideType.delete({where:{id}});await logActivity({adminId:admin.id,action:"guide_type.delete",entityType:"GuideType",entityId:id});revalidateHome();return actionOk("Type removed; its guides remain available as general guides.");}catch(e){return actionError(toUserMessage(e));}}
