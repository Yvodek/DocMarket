import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/current-admin";
import { AdminShell } from "@/components/admin/admin-shell";
import { ToastProvider } from "@/components/admin/toast";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();
  if (admin.mustChangePassword) redirect("/admin/change-password");
  return (
    <ToastProvider>
      <AdminShell
        admin={{ name: admin.name, email: admin.email, role: admin.role }}
      >
        {children}
      </AdminShell>
    </ToastProvider>
  );
}
