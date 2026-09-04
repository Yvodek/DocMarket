import { randomBytes, randomInt } from "node:crypto";
import { prisma } from "@/lib/prisma";

async function generateBookingNumber(): Promise<string> {
  for (let i = 0; i < 6; i++) {
    const candidate = `PW-${randomInt(100000, 999999)}`;
    const existing = await prisma.booking.findUnique({
      where: { bookingNumber: candidate },
    });
    if (!existing) return candidate;
  }
  throw new Error("Could not generate a unique booking number.");
}

export async function createBookingForSession({
  classSlug,
  sessionId,
  name,
  email,
  phone,
  ipAddress,
  userAgent,
}: {
  classSlug: string;
  sessionId: string;
  name: string;
  email: string;
  phone?: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  const cls = await prisma.class.findFirst({
    where: { slug: classSlug, status: "PUBLISHED" },
  });
  if (!cls) throw new Error("This class isn't available for booking.");

  const session = await prisma.classSession.findUnique({
    where: { id: sessionId },
  });
  if (!session || session.classId !== cls.id || session.isCancelled) {
    throw new Error("That session isn't available.");
  }
  if (session.startsAt.getTime() < Date.now()) {
    throw new Error("That session has already started.");
  }
  if (session.seatsBooked >= session.seats) {
    throw new Error("That session is full. Please choose another time.");
  }

  const bookingNumber = await generateBookingNumber();
  const accessToken = randomBytes(24).toString("base64url");

  return prisma.booking.create({
    data: {
      bookingNumber,
      classId: cls.id,
      sessionId: session.id,
      name,
      email: email.toLowerCase(),
      phone: phone || null,
      status: "PENDING",
      amountCents: cls.priceCents,
      currency: cls.currency,
      accessToken,
      ipAddress,
      userAgent,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    },
    include: { class: true, session: true },
  });
}
