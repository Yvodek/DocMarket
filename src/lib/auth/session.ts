import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE_NAME } from "@/lib/auth/constants";

export { ADMIN_COOKIE_NAME } from "@/lib/auth/constants";

// Server-side sessions. The cookie carries `<token>.<hmac(token)>`:
//   - the HMAC lets `proxy.ts` reject obviously forged cookies without a
//     database round-trip (an optimistic check only), and
//   - the opaque token is always looked up in `admin_sessions` for the
//     real check, so a session can be revoked instantly.

const TTL_DAYS = Number(process.env.ADMIN_SESSION_TTL_DAYS) || 7;

function secret(): string {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 16) {
    throw new Error(
      "ADMIN_SESSION_SECRET is missing or too short (needs 16+ characters)."
    );
  }
  return s;
}

function sign(token: string): string {
  return createHmac("sha256", secret()).update(token).digest("base64url");
}

export function cookieToToken(value: string | undefined | null): string | null {
  if (!value) return null;
  const dot = value.lastIndexOf(".");
  if (dot <= 0) return null;
  const token = value.slice(0, dot);
  const sig = value.slice(dot + 1);
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(token));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return token;
}

export async function createSession(
  adminId: string,
  meta: { ip?: string | null; userAgent?: string | null }
): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + TTL_DAYS * 24 * 60 * 60 * 1000);

  await prisma.adminSession.create({
    data: {
      token,
      adminId,
      expiresAt,
      ipAddress: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
    },
  });

  const store = await cookies();
  store.set(ADMIN_COOKIE_NAME, `${token}.${sign(token)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

type SessionWithAdmin = Awaited<
  ReturnType<typeof prisma.adminSession.findUnique>
> & {
  admin: NonNullable<Awaited<ReturnType<typeof prisma.admin.findUnique>>>;
};

export async function readSession(): Promise<SessionWithAdmin | null> {
  const store = await cookies();
  const token = cookieToToken(store.get(ADMIN_COOKIE_NAME)?.value);
  if (!token) return null;

  const session = await prisma.adminSession.findUnique({
    where: { token },
    include: { admin: true },
  });

  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) return null;
  if (!session.admin.isActive) return null;

  // Best-effort "last seen" refresh, at most once a minute.
  if (Date.now() - session.lastSeenAt.getTime() > 60_000) {
    prisma.adminSession
      .update({ where: { id: session.id }, data: { lastSeenAt: new Date() } })
      .catch(() => {});
  }

  return session as SessionWithAdmin;
}

export async function destroyCurrentSession(): Promise<void> {
  const store = await cookies();
  const token = cookieToToken(store.get(ADMIN_COOKIE_NAME)?.value);
  if (token) {
    await prisma.adminSession.deleteMany({ where: { token } }).catch(() => {});
  }
  store.delete(ADMIN_COOKIE_NAME);
}

export async function destroyAllSessionsForAdmin(adminId: string): Promise<void> {
  await prisma.adminSession.deleteMany({ where: { adminId } });
}
