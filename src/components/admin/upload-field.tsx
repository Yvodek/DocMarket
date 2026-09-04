"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, Loader2, CheckCircle2, X } from "lucide-react";
import { useToast } from "@/components/admin/toast";
import { Button } from "@/components/ui/button";

type Props = {
  documentId: string;
  kind: "cover" | "preview" | "file";
  /** Override the upload endpoint (defaults to the document upload route). */
  endpoint?: string;
  accept: string;
  /** name of the file currently stored, if any */
  currentName?: string | null;
  currentMeta?: string | null;
  /** image preview URL (cover only) */
  previewUrl?: string | null;
  ctaLabel: string;
  onRemove?: () => Promise<{ ok: boolean; message?: string; error?: string }>;
  /** extra form fields to send alongside the file */
  appendFields?: () => Record<string, string>;
};

export function UploadField({
  documentId,
  kind,
  endpoint,
  accept,
  currentName,
  currentMeta,
  previewUrl,
  ctaLabel,
  onRemove,
  appendFields,
}: Props) {
  const router = useRouter();
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [justDone, setJustDone] = useState(false);

  async function upload(file: File) {
    setBusy(true);
    setJustDone(false);
    try {
      const fd = new FormData();
      fd.set("kind", kind);
      fd.set("file", file);
      if (appendFields) {
        for (const [k, v] of Object.entries(appendFields())) fd.set(k, v);
      }
      const res = await fetch(
        endpoint ?? `/api/admin/documents/${documentId}/upload`,
        { method: "POST", body: fd }
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        toast.show(
          data.error ?? "We couldn't upload that file. Please try again.",
          "error"
        );
        return;
      }
      toast.show(data.message ?? "File uploaded ✓", "success");
      setJustDone(true);
      router.refresh();
    } catch {
      toast.show("We couldn't reach the server. Please try again.", "error");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="rounded-md border border-border bg-background p-3">
      <div className="flex items-center gap-3">
        {kind === "cover" && previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Cover preview"
            className="h-16 w-12 shrink-0 rounded border border-border object-cover"
          />
        ) : null}

        <div className="min-w-0 flex-1">
          {currentName ? (
            <p className="flex items-center gap-1.5 truncate text-sm text-ink">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
              <span className="truncate">{currentName}</span>
            </p>
          ) : (
            <p className="text-sm text-ink-subtle">No file yet</p>
          )}
          {currentMeta && (
            <p className="mt-0.5 text-xs text-ink-subtle">{currentMeta}</p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {currentName && onRemove && (
            <button
              type="button"
              className="rounded p-1.5 text-ink-subtle hover:bg-black/[.06] hover:text-danger"
              aria-label="Remove"
              onClick={async () => {
                setBusy(true);
                const res = await onRemove();
                toast.fromResult(res);
                setBusy(false);
                if (res.ok) router.refresh();
              }}
              disabled={busy}
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Uploading…
              </>
            ) : justDone ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-success" /> Done
              </>
            ) : (
              <>
                <UploadCloud className="h-4 w-4" /> {ctaLabel}
              </>
            )}
          </Button>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void upload(f);
        }}
      />
    </div>
  );
}
