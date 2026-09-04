import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { KeyRound } from "lucide-react";
import { getCurrentAdmin } from "@/lib/auth/current-admin";
import { Card } from "@/components/admin/ui";
import { ChangePasswordForm } from "./form";

export const metadata: Metadata = {
  title: "Change password",
  robots: { index: false, follow: false },
};

export default async function ChangePasswordPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-semibold text-ink">Set a new password</h1>
          <p className="text-sm text-ink-muted">
            {admin.mustChangePassword
              ? "Before you continue, choose your own password."
              : "Update your password."}
          </p>
        </div>
        <Card>
          <ChangePasswordForm />
        </Card>
      </div>
    </div>
  );
}
