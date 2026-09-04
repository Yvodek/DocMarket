import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ token: string }> }
) {
  const { token } = await ctx.params;
  const booking = await prisma.booking.findFirst({
    where: { accessToken: token },
    select: { status: true },
  });
  if (!booking) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ status: booking.status });
}
