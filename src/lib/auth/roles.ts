// Admin roles and the permission matrix (spec section 26). Permissions
// are enforced on the server in every page, Server Action and Route
// Handler - never only hidden in the UI.

export const ADMIN_ROLES = [
  "SUPER_ADMIN",
  "EDITOR",
  "REVIEWER",
  "CLASS_MANAGER",
  "SUPPORT",
] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: "Super Admin",
  EDITOR: "Content Editor",
  REVIEWER: "Content Reviewer",
  CLASS_MANAGER: "Class Manager",
  SUPPORT: "Support",
};

export const ROLE_DESCRIPTIONS: Record<AdminRole, string> = {
  SUPER_ADMIN: "Full access to everything.",
  EDITOR: "Create and edit guides, platforms, resources and media (can't publish).",
  REVIEWER: "Review and publish submitted content.",
  CLASS_MANAGER: "Manage classes, instructors, sessions and bookings.",
  SUPPORT: "View content, bookings and analytics.",
};

export type Permission =
  | "dashboard.view"
  | "content.view"
  | "content.create"
  | "content.edit"
  | "content.delete"
  | "content.review"
  | "content.publish"
  | "taxonomy.manage"
  | "resources.view"
  | "resources.manage"
  | "media.view"
  | "media.manage"
  | "classes.view"
  | "classes.manage"
  | "instructors.manage"
  | "bookings.view"
  | "bookings.manage"
  | "analytics.view"
  | "activity.view"
  | "settings.view"
  | "settings.manage"
  | "admins.manage";

const MATRIX: Record<AdminRole, Permission[] | "*"> = {
  SUPER_ADMIN: "*",
  EDITOR: [
    "dashboard.view",
    "content.view",
    "content.create",
    "content.edit",
    "content.delete",
    "taxonomy.manage",
    "resources.view",
    "resources.manage",
    "media.view",
    "media.manage",
    "activity.view",
  ],
  REVIEWER: [
    "dashboard.view",
    "content.view",
    "content.edit",
    "content.review",
    "content.publish",
    "resources.view",
    "resources.manage",
    "media.view",
    "activity.view",
  ],
  CLASS_MANAGER: [
    "dashboard.view",
    "content.view",
    "classes.view",
    "classes.manage",
    "instructors.manage",
    "bookings.view",
    "bookings.manage",
    "media.view",
    "activity.view",
  ],
  SUPPORT: [
    "dashboard.view",
    "content.view",
    "resources.view",
    "bookings.view",
    "analytics.view",
    "activity.view",
  ],
};

export function normalizeRole(raw: string | null | undefined): AdminRole {
  if (!raw) return "SUPPORT";
  if (raw === "ADMIN" || raw === "OWNER") return "SUPER_ADMIN";
  return (ADMIN_ROLES as readonly string[]).includes(raw)
    ? (raw as AdminRole)
    : "SUPPORT";
}

export function roleCan(role: AdminRole, permission: Permission): boolean {
  const allowed = MATRIX[role];
  return allowed === "*" || allowed.includes(permission);
}
