import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/current-admin";
import { listMedia } from "@/lib/admin/media";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { Pagination } from "@/components/ui/pagination";
import { MediaClient } from "./media-client";

export const metadata: Metadata = { title: "Media" };

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin("media.view");
  const sp = await searchParams;
  const folder = one(sp.folder) ?? "ALL";
  const page = Number(one(sp.page) ?? "1") || 1;

  const { assets, total, totalPages, folders } = await listMedia({ folder, page });

  return (
    <>
      <PageHeader
        title="Media"
        description={`${total} image${total === 1 ? "" : "s"} — covers, category art and banners.`}
      />
      <PageBody className="flex flex-col gap-4">
        {folders.length > 1 && (
          <div className="flex flex-wrap gap-1 text-sm">
            {["ALL", ...folders].map((f) => (
              <a
                key={f}
                href={f === "ALL" ? "/admin/media" : `/admin/media?folder=${f}`}
                className={`rounded-md px-2.5 py-1 font-medium ${
                  folder === f
                    ? "bg-primary text-white"
                    : "text-ink-muted hover:bg-black/[.04]"
                }`}
              >
                {f === "ALL" ? "All" : f}
              </a>
            ))}
          </div>
        )}
        <MediaClient assets={assets} />
        <Pagination
          basePath="/admin/media"
          searchParams={{ folder: folder === "ALL" ? undefined : folder }}
          page={page}
          totalPages={totalPages}
        />
      </PageBody>
    </>
  );
}
