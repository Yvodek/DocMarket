import { NextResponse } from "next/server";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { trackEvent } from "@/lib/analytics-track";

// Outbound resource link with click tracking (spec section 29).
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ slug: string }> }
) {
  const { slug } = await ctx.params;
  const resource = await prisma.resource.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: { id: true, officialUrl: true, websiteUrl: true },
  });
  const target = resource?.officialUrl || resource?.websiteUrl;
  if (!resource || !target) {
    return NextResponse.redirect(new URL("/resources", _req.url));
  }
  trackEvent({ type: "RESOURCE_CLICK", entityType: "Resource", entityId: resource.id });
  after(() =>
    prisma.resource
      .update({ where: { id: resource.id }, data: { clickCount: { increment: 1 } } })
      .catch(() => {})
  );
  return NextResponse.redirect(target);
}
