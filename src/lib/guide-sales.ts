import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
export function orderHash(token: string) { return createHash("sha256").update(token).digest("hex"); }
export const saleVisibility = { status: "PUBLISHED" as const, section: { isActive: true, OR: [{ parentId: null }, { parent: { isActive: true } }] } };
export async function orderByToken(token: string) {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  return prisma.guideOrder.findUnique({ where: { tokenHash: orderHash(token) } });
}
