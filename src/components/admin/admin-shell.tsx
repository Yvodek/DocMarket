"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Building2,
  Library,
  FolderTree,
  GraduationCap,
  UserSquare,
  CalendarCheck,
  ScrollText,
  Settings,
  BarChart3,
  UsersRound,
  Zap,
  Image as ImageIcon,
  Compass,
  Menu,
  X,
  LogOut,
  ExternalLink,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { brand } from "@/lib/config/brand";
import {
  roleCan,
  ROLE_LABELS,
  type AdminRole,
  type Permission,
} from "@/lib/auth/roles";
import { signOut } from "@/app/admin/(protected)/actions";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  permission: Permission;
  /** exact-match only (the dashboard root) */
  exact?: boolean;
};

const NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, permission: "dashboard.view", exact: true },
  { href: "/admin/homepage", label: "Homepage Manager", icon: LayoutDashboard, permission: "settings.manage" },
  { href: "/admin/guides", label: "Guides", icon: BookOpen, permission: "content.view" },
  { href: "/admin/guide-types", label: "Guide types", icon: BookOpen, permission: "taxonomy.manage" },
  { href: "/admin/platforms", label: "Platforms", icon: Building2, permission: "content.view" },
  { href: "/admin/remote-work", label: "Remote Work", icon: Compass, permission: "content.view" },
  { href: "/admin/proxies", label: "Proxies", icon: Compass, permission: "content.view" },
  { href: "/admin/marketplace", label: "Marketplace", icon: Compass, permission: "content.view" },
  { href: "/admin/resources", label: "Resources", icon: Library, permission: "resources.view" },
  { href: "/admin/sections", label: "Sections & tags", icon: FolderTree, permission: "taxonomy.manage" },
  { href: "/admin/classes", label: "Classes", icon: GraduationCap, permission: "classes.view" },
  { href: "/admin/instructors", label: "Instructors", icon: UserSquare, permission: "instructors.manage" },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck, permission: "bookings.view" },
  { href: "/admin/exam-enquiries", label: "Exam enquiries", icon: GraduationCap, permission: "bookings.view" },
  { href: "/admin/guide-sales", label: "Guide sales & payments", icon: BookOpen, permission: "settings.manage" },
  { href: "/admin/media", label: "Media", icon: ImageIcon, permission: "media.view" },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3, permission: "analytics.view" },
  { href: "/admin/automations", label: "Automations", icon: Zap, permission: "settings.manage" },
  { href: "/admin/activity", label: "Activity", icon: ScrollText, permission: "activity.view" },
  { href: "/admin/team", label: "Team", icon: UsersRound, permission: "admins.manage" },
  { href: "/admin/settings", label: "Settings", icon: Settings, permission: "settings.view" },
];

export function AdminShell({
  admin,
  children,
}: {
  admin: { name: string; email: string; role: AdminRole };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const items = NAV.filter((item) => roleCan(admin.role, item.permission));

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  const nav = (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setDrawerOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive(item)
                ? "bg-primary text-white"
                : "text-ink-muted hover:bg-black/[.04] hover:text-ink"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const sidebarInner = (
    <div className="flex h-full flex-col gap-6 p-4">
      <Link href="/admin" className="flex items-center gap-2 px-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
          <Compass className="h-4 w-4" />
        </span>
        <span className="font-semibold text-ink">{brand.name}</span>
      </Link>

      {nav}

      <div className="mt-auto flex flex-col gap-3 border-t border-border pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 px-3 text-xs font-medium text-ink-subtle hover:text-ink"
        >
          <ExternalLink className="h-3.5 w-3.5" /> View storefront
        </Link>
        <div className="px-3">
          <p className="truncate text-sm font-medium text-ink">{admin.name}</p>
          <p className="truncate text-xs text-ink-subtle">
            {ROLE_LABELS[admin.role]}
          </p>
        </div>
        <form action={signOut} className="px-1">
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-ink-muted hover:bg-black/[.04] hover:text-danger"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen overflow-y-auto border-r border-border bg-surface lg:block">
        {sidebarInner}
      </aside>

      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white">
            <Compass className="h-4 w-4" />
          </span>
          <span className="font-semibold text-ink">{brand.name}</span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
          className="rounded-md p-2 text-ink-muted hover:bg-black/[.04]"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-ink/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-64 bg-surface shadow-xl">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-3 rounded-md p-1.5 text-ink-muted hover:bg-black/[.04]"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarInner}
          </div>
        </div>
      )}

      <div className="min-w-0">{children}</div>
    </div>
  );
}
