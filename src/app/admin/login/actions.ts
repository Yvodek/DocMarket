"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { rateLimit, resetRateLimit } from "@/lib/rate-limit";
import type { ActionResult } from "@/lib/admin/form";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function safeNext(raw: FormDataEntryValue | null): string {
  const value = typeof raw === "string" ? raw : "";
  // Only allow same-site admin paths.
  if (value.startsWith("/admin") && !value.startsWith("//")) return value;
  return "/admin";
}

export async function signIn(
  _prev: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  if (!EMAIL_RE.test(email) || password.length === 0) {
    return { ok: false, error: "Enter your email and password." };
  }

  const head = await headers();
  const ip =
    head.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    head.get("x-real-ip") ||
    "unknown";
  const userAgent = head.get("user-agent");

  // Throttle by IP and by account so neither a single IP nor a single
  // targeted account can be brute-forced.
  const ipLimit = rateLimit(`login:ip:${ip}`, 10, 15 * 60_000);
  const acctLimit = rateLimit(`login:acct:${email}`, 6, 15 * 60_000);
  if (!ipLimit.ok || !acctLimit.ok) {
    return {
      ok: false,
      error:
        "Too many sign-in attempts. Please wait a few minutes and try again.",
    };
  }

  const admin = await prisma.admin.findUnique({ where: { email } });

  // Always run a verification to keep timing roughly constant whether or
  // not the account exists.
  const placeholder =
    "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";
  const ok = await verifyPassword(
    password,
    admin?.passwordHash ?? placeholder
  );

  if (!admin || !admin.isActive || !ok) {
    return { ok: false, error: "That email or password is incorrect." };
  }

  resetRateLimit(`login:acct:${email}`);

  await prisma.admin.update({
    where: { id: admin.id },
    data: { lastLoginAt: new Date() },
  });
  await prisma.auditLog.create({
    data: {
      adminId: admin.id,
      action: "admin.login",
      entityType: "Admin",
      entityId: admin.id,
      metadata: { ip, userAgent },
    },
  });

  await createSession(admin.id, { ip, userAgent });

  redirect(next);
}
