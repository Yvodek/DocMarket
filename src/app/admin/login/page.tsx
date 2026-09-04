import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FileText } from "lucide-react";
import { brand } from "@/lib/config/brand";
import { getCurrentAdmin } from "@/lib/auth/current-admin";
import { Card } from "@/components/admin/ui";
import { LoginForm } from "@/app/admin/login/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const admin = await getCurrentAdmin();
  const { next } = await searchParams;
  if (admin) redirect(next && next.startsWith("/admin") ? next : "/admin");

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
            <FileText className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-semibold text-ink">
            {brand.name} admin
          </h1>
          <p className="text-sm text-ink-muted">
            Sign in to manage your store.
          </p>
        </div>

        <Card>
          <LoginForm next={next} />
        </Card>

        <p className="mt-4 text-center text-xs text-ink-subtle">
          This area is for store staff only.
        </p>
      </div>
    </div>
  );
}
