import {prisma} from "@/lib/prisma";
export async function getPlatformGuides(platformId:string,admin=false){
 return prisma.guide.findMany({where:{OR:[{platformId},{platforms:{some:{id:platformId}}}],...(admin?{}:{status:"PUBLISHED",section:{isActive:true,OR:[{parentId:null},{parent:{isActive:true}}]}})},orderBy:[{displayOrder:"asc"},{title:"asc"},{id:"asc"}],select:{id:true,slug:true,title:true,shortDescription:true,difficulty:true,readingMinutes:true,isPaid:true,featured:true,status:true,displayOrder:true,updatedAt:true,guideType:true,section:{select:{name:true,slug:true}}}});
}
export async function guideNeighbours(guideId:string,platformId:string){
 const guides=await getPlatformGuides(platformId);const index=guides.findIndex(g=>g.id===guideId);
 return index<0?{previous:null,next:null}:{previous:guides[index-1]||null,next:guides[index+1]||null};
}
