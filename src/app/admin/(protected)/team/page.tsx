import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/current-admin";
import { listAdmins } from "@/lib/admin/team";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { TeamClient } from "./team-client";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage() {
  const me = await requireAdmin("admins.manage");
  const admins = await listAdmins();

  return (
    <>
      <PageHeader
        title="Team"
        description="Add staff and control what each person can do. Permissions are enforced on the server."
      />
      <PageBody>
        <TeamClient admins={admins} meId={me.id} />
      </PageBody>
    </>
  );
}
