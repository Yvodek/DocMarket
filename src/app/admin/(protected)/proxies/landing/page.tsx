import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/current-admin";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { readProxyLanding } from "@/lib/proxy-config";
import { LandingForm } from "../../remote-work/landing/landing-form";
import { saveProxyLanding } from "../actions";
export default async function Page() { await requireAdmin("taxonomy.manage"); const section = await prisma.section.findUniqueOrThrow({ where: { slug: "proxies" } }); return <><PageHeader title="Proxy landing page" /><PageBody className="mx-auto max-w-3xl"><LandingForm values={readProxyLanding(section.directorySettings)} save={saveProxyLanding} /></PageBody></>; }
