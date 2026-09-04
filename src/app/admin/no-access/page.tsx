import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { ROLE_LABELS } from "@/lib/auth/roles";

export const metadata: Metadata = {
  title: "No access",
  robots: { index: false, follow: false },
};

export default async function NoAccessPage() {
  const admin = await requireAdmin();
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="max-w-sm text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-semibold text-ink">
          You don&apos;t have access to that page
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Your role ({ROLE_LABELS[admin.role]}) doesn&apos;t include this area.
          Ask a Super Admin if you think you need it.
        </p>
        <Link
          href="/admin"
          className="mt-5 inline-block text-sm font-medium text-primary hover:underline"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
