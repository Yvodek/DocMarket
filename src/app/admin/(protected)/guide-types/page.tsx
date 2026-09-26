import {requireAdmin} from "@/lib/auth/current-admin";
import {prisma} from "@/lib/prisma";
import {PageHeader,PageBody} from "@/components/admin/page-header";
import {TypeEditor} from "./editor";
export default async function Page(){await requireAdmin("taxonomy.manage");const types=await prisma.guideType.findMany({orderBy:[{displayOrder:"asc"},{name:"asc"}]});return <><PageHeader title="Guide types" description="Reusable types for every platform. Choose the preparation section or Other Guides."/><PageBody><div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2"><TypeEditor key={types.length}/>{types.map(t=><TypeEditor key={t.id+t.name+t.group+t.displayOrder} type={t}/>)}</div></PageBody></>;}
