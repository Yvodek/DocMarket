import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Signed, expiring token that lets a guest re-open their list of
// purchases from an email link - no password, no account. Reuses the
// app secret with a purpose prefix so these tokens can't be swapped for
// admin session tokens.

const PREFIX = "purchase-lookup";

function secret(): string {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 16) {
    throw new Error("ADMIN_SESSION_SECRET is missing or too short.");
  }
  return s;
}

function sign(payload: string): string {
  return createHmac("sha256", secret())
    .update(`${PREFIX}:${payload}`)
    .digest("base64url");
}

export function createPurchaseLookupToken(
  email: string,
  ttlMs = 24 * 60 * 60 * 1000
): string {
  const exp = Date.now() + ttlMs;
  const payload = Buffer.from(`${email.toLowerCase()}|${exp}`).toString(
    "base64url"
  );
  return `${payload}.${sign(payload)}`;
}

export function readPurchaseLookupToken(token: string): string | null {
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);

  const a = Buffer.from(sig);
  const b = Buffer.from(sign(payload));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const [email, expStr] = Buffer.from(payload, "base64url")
      .toString("utf8")
      .split("|");
    if (!email || !expStr) return null;
    if (Number(expStr) < Date.now()) return null;
    return email;
  } catch {
    return null;
  }
}
