"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MoreHorizontal,
  Pencil,
  Eye,
  EyeOff,
  Send,
  Undo2,
  Archive,
  Copy,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { useToast } from "@/components/admin/toast";
import { ContentStatusBadge } from "@/components/admin/status-badge";
import {
  submitGuideForReview,
  publishGuide,
  unpublishGuide,
  returnGuideToDraft,
  archiveGuide,
  duplicateGuide,
  deleteGuide,
} from "./actions";

type Guide = {
  id: string;
  title: string;
  slug: string;
  status: string;
  section: string;
  difficulty: string;
  isPaid: boolean;
  featured: boolean;
  viewCount: number;
  scheduledFor: string | null;
  updatedAt: string;
};

function since(iso: string) {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (d <= 0) return "today";
  if (d === 1) return "yesterday";
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function GuidesTable({ guides }: { guides: Guide[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();

  function run(fn: () => Promise<{ ok: boolean; message?: string; error?: string }>) {
    start(async () => {
      const res = await fn();
      toast.fromResult(res);
      if (res.ok) router.refresh();
    });
  }

  if (guides.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-surface py-16 text-center">
        <p className="text-sm font-medium text-ink">No guides here</p>
        <Link href="/admin/guides/new" className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
          Create your first guide
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-surface">
      <table className="w-full min-w-[680px] text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-ink-subtle">
            <th className="px-3 py-2.5">Guide</th>
            <th className="px-3 py-2.5">Status</th>
            <th className="px-3 py-2.5">Views</th>
            <th className="px-3 py-2.5">Updated</th>
            <th className="w-10 px-3 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {guides.map((g) => (
            <tr key={g.id} className="hover:bg-white/[.02]">
              <td className="px-3 py-2.5">
                <Link href={`/admin/guides/${g.id}`} className="font-medium text-ink hover:text-primary">
                  {g.title}
                </Link>
                <p className="text-xs text-ink-subtle">
                  {g.section} · {g.difficulty.toLowerCase()} · /{g.slug}
                  {g.featured && " · featured"}
                  {g.scheduledFor && ` · scheduled ${new Date(g.scheduledFor).toLocaleDateString()}`}
                </p>
              </td>
              <td className="px-3 py-2.5">
                <ContentStatusBadge status={g.status} />
              </td>
              <td className="px-3 py-2.5 text-ink-muted">{g.viewCount}</td>
              <td className="px-3 py-2.5 whitespace-nowrap text-ink-subtle">{since(g.updatedAt)}</td>
              <td className="px-3 py-2.5">
                <details className="group relative">
                  <summary className="flex cursor-pointer list-none items-center justify-center rounded-md p-1.5 text-ink-muted hover:bg-white/[.06]">
                    <MoreHorizontal className="h-4 w-4" />
                  </summary>
                  <div className="absolute right-0 z-30 mt-1 w-48 rounded-md border border-border bg-surface py-1 shadow-card-hover">
                    <Link href={`/admin/guides/${g.id}`} className="menu-item">
                      <Pencil className="h-4 w-4" /> Edit
                    </Link>
                    {g.status === "PUBLISHED" && (
                      <a href={`/guides/${g.slug}`} target="_blank" rel="noreferrer" className="menu-item">
                        <ExternalLink className="h-4 w-4" /> View on site
                      </a>
                    )}
                    {(g.status === "DRAFT" || g.status === "ARCHIVED") && (
                      <button className="menu-item w-full" disabled={pending} onClick={() => run(() => submitGuideForReview(g.id))}>
                        <Send className="h-4 w-4" /> Submit for review
                      </button>
                    )}
                    {g.status !== "PUBLISHED" && (
                      <button className="menu-item w-full" disabled={pending} onClick={() => run(() => publishGuide(g.id))}>
                        <Eye className="h-4 w-4" /> Publish
                      </button>
                    )}
                    {g.status === "PUBLISHED" && (
                      <button className="menu-item w-full" disabled={pending} onClick={() => run(() => unpublishGuide(g.id))}>
                        <EyeOff className="h-4 w-4" /> Unpublish
                      </button>
                    )}
                    {g.status === "PENDING_REVIEW" && (
                      <button className="menu-item w-full" disabled={pending} onClick={() => run(() => returnGuideToDraft(g.id))}>
                        <Undo2 className="h-4 w-4" /> Return to draft
                      </button>
                    )}
                    <button className="menu-item w-full" disabled={pending} onClick={() => run(() => duplicateGuide(g.id))}>
                      <Copy className="h-4 w-4" /> Duplicate
                    </button>
                    {g.status !== "ARCHIVED" && (
                      <button className="menu-item w-full" disabled={pending} onClick={() => run(() => archiveGuide(g.id))}>
                        <Archive className="h-4 w-4" /> Archive
                      </button>
                    )}
                    <button
                      className="menu-item w-full text-danger"
                      disabled={pending}
                      onClick={() => {
                        if (confirm(`Delete "${g.title}" permanently?`)) run(() => deleteGuide(g.id));
                      }}
                    >
                      <Trash2 className="h-4 w-4" /> Delete
                    </button>
                  </div>
                </details>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
