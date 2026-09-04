import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { ResourceForm } from "@/components/admin/resource-form";
import { createResource } from "../actions";

export const metadata: Metadata = { title: "New resource" };

export default async function NewResourcePage() {
  await requireAdmin("resources.manage");

  return (
    <>
      <PageHeader
        title="New resource"
        description="Saved as a draft."
        actions={
          <Link href="/admin/resources" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> Resources
          </Link>
        }
      />
      <PageBody className="mx-auto max-w-3xl">
        <ResourceForm mode="create" action={createResource} />
      </PageBody>
    </>
  );
}
