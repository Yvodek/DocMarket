import { prisma } from "@/lib/prisma";
import { assertAdmin, AuthError } from "@/lib/auth/current-admin";
import { toCsv } from "@/lib/csv-export";
import type { Prisma } from "@/generated/prisma/client";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await assertAdmin("bookings.view");
  } catch (err) {
    const status = err instanceof AuthError ? err.status : 401;
    return new Response(err instanceof Error ? err.message : "Unauthorized", { status });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? undefined;
  const q = searchParams.get("q")?.trim();

  const where: Prisma.BookingWhereInput = {};
  if (status && status !== "ALL")
    where.status = status as Prisma.BookingWhereInput["status"];
  if (q)
    where.OR = [
      { bookingNumber: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { name: { contains: q, mode: "insensitive" } },
    ];

  const bookings = await prisma.booking.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 5000,
    include: {
      class: { select: { title: true } },
      session: { select: { startsAt: true } },
    },
  });

  const rows = bookings.map((b) => ({
    booking_number: b.bookingNumber,
    status: b.status,
    name: b.name,
    email: b.email,
    phone: b.phone ?? "",
    class: b.class.title,
    session_starts_at: b.session.startsAt.toISOString(),
    amount: (b.amountCents / 100).toFixed(2),
    currency: b.currency,
    created_at: b.createdAt.toISOString(),
    paid_at: b.paidAt?.toISOString() ?? "",
  }));

  const csv = toCsv(rows.length ? rows : [{ booking_number: "", status: "", name: "", email: "", phone: "", class: "", session_starts_at: "", amount: "", currency: "", created_at: "", paid_at: "" }]);
  const date = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="bookings-${date}.csv"`,
    },
  });
}
