"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Send, Eye, EyeOff, Undo2, Archive, Trash2, ExternalLink } from "lucide-react";
import { Card } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { ContentStatusBadge } from "@/components/admin/status-badge";
import { useToast } from "@/components/admin/toast";
import type { ActionResult } from "@/lib/admin/form";

type Fn = () => Promise<ActionResult>;

/**
 * Moderation controls for any ContentStatus-backed entity. The parent
 * binds each server action to the row id and passes them in.
 */
export function ContentStatusActions({
  status,
  publicHref,
  removeRedirect,
  note,
  actions,
}: {
  status: string;
  publicHref?: string;
  removeRedirect: string;
  note?: string;
  actions: {
    submit?: Fn;
    publish: Fn;
    unpublish: Fn;
    returnToDraft?: Fn;
    archive: Fn;
    remove: Fn;
  };
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();

  function run(fn: Fn, { leave }: { leave?: string } = {}) {
    start(async () => {
      const res = await fn();
      toast.fromResult(res);
      if (res.ok) {
        if (leave) router.push(leave);
        else router.refresh();
      }
    });
  }

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">Status</h2>
        <ContentStatusBadge status={status} />
      </div>

      <div className="flex flex-wrap gap-2">
        {actions.submit && (status === "DRAFT" || status === "ARCHIVED") && (
          <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => run(actions.submit!)}>
            <Send className="h-4 w-4" /> Submit for review
          </Button>
        )}
        {status !== "PUBLISHED" && (
          <Button type="button" size="sm" disabled={pending} onClick={() => run(actions.publish)}>
            <Eye className="h-4 w-4" /> Publish
          </Button>
        )}
        {status === "PUBLISHED" && (
          <>
            <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => run(actions.unpublish)}>
              <EyeOff className="h-4 w-4" /> Unpublish
            </Button>
            {publicHref && (
              <Button href={publicHref} size="sm" variant="ghost" target="_blank" rel="noreferrer">
                <ExternalLink className="h-4 w-4" /> View
              </Button>
            )}
          </>
        )}
        {actions.returnToDraft && status === "PENDING_REVIEW" && (
          <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => run(actions.returnToDraft!)}>
            <Undo2 className="h-4 w-4" /> Return to draft
          </Button>
        )}
        {status !== "ARCHIVED" && (
          <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => run(actions.archive)}>
            <Archive className="h-4 w-4" /> Archive
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="text-danger hover:bg-danger-soft"
          disabled={pending}
          onClick={() => {
            if (confirm("Delete this permanently?")) run(actions.remove, { leave: removeRedirect });
          }}
        >
          <Trash2 className="h-4 w-4" /> Delete
        </Button>
      </div>

      {note && <p className="text-xs text-ink-subtle">{note}</p>}
    </Card>
  );
}
