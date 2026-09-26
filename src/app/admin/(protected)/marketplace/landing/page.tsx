import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/current-admin";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { readMarketplaceLanding } from "@/lib/marketplace-config";
import { LandingForm } from "../../remote-work/landing/landing-form";
import { saveMarketplaceLanding } from "../actions";
export default async function Page() { await requireAdmin("taxonomy.manage"); const section = await prisma.section.findUniqueOrThrow({ where: { slug: "marketplace" } }); return <><PageHeader title="Marketplace landing page" /><PageBody className="mx-auto max-w-3xl"><LandingForm values={readMarketplaceLanding(section.directorySettings)} save={saveMarketplaceLanding} /></PageBody></>; }
