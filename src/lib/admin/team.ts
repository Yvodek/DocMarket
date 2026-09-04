import { prisma } from "@/lib/prisma";
import { normalizeRole } from "@/lib/auth/roles";

export async function listAdmins() {
  const rows = await prisma.admin.findMany({
    orderBy: [{ isActive: "desc" }, { createdAt: "asc" }],
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      mustChangePassword: true,
      lastLoginAt: true,
      createdAt: true,
      _count: { select: { sessions: true } },
    },
  });
  return rows.map((a) => ({
    id: a.id,
    email: a.email,
    name: a.name,
    role: normalizeRole(a.role),
    isActive: a.isActive,
    mustChangePassword: a.mustChangePassword,
    lastLoginAt: a.lastLoginAt?.toISOString() ?? null,
    createdAt: a.createdAt.toISOString(),
    activeSessions: a._count.sessions,
  }));
}

export async function countActiveSuperAdmins(exceptId?: string): Promise<number> {
  const admins = await prisma.admin.findMany({
    where: { isActive: true, ...(exceptId ? { id: { not: exceptId } } : {}) },
    select: { role: true },
  });
  return admins.filter((a) => normalizeRole(a.role) === "SUPER_ADMIN").length;
}
