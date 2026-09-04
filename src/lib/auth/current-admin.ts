import { cache } from "react";
import { redirect } from "next/navigation";
import { readSession } from "@/lib/auth/session";
import {
  normalizeRole,
  roleCan,
  type AdminRole,
  type Permission,
} from "@/lib/auth/roles";

export type AdminActor = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  mustChangePassword: boolean;
};

// Memoized for the duration of a single request so multiple
// requireAdmin() calls across a page + its actions hit the DB once.
export const getCurrentAdmin = cache(async (): Promise<AdminActor | null> => {
  const session = await readSession();
  if (!session) return null;
  return {
    id: session.admin.id,
    name: session.admin.name,
    email: session.admin.email,
    role: normalizeRole(session.admin.role),
    mustChangePassword: session.admin.mustChangePassword,
  };
});

export function adminCan(admin: AdminActor, permission: Permission): boolean {
  return roleCan(admin.role, permission);
}

/**
 * For pages and layouts: redirects instead of throwing so the visitor
 * lands somewhere sensible.
 */
export async function requireAdmin(
  permission?: Permission
): Promise<AdminActor> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  if (permission && !roleCan(admin.role, permission)) redirect("/admin/no-access");
  return admin;
}

export class AuthError extends Error {
  constructor(
    public readonly status: 401 | 403,
    message: string
  ) {
    super(message);
    this.name = "AuthError";
  }
}

/**
 * For Server Actions and Route Handlers: throws a typed AuthError the
 * caller can turn into a form message or an HTTP status.
 */
export async function assertAdmin(
  permission?: Permission
): Promise<AdminActor> {
  const admin = await getCurrentAdmin();
  if (!admin) throw new AuthError(401, "Please sign in again.");
  if (permission && !roleCan(admin.role, permission)) {
    throw new AuthError(403, "You don't have permission to do that.");
  }
  return admin;
}
