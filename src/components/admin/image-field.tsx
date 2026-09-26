"use client";

import { useRef, useState } from "react";
import { UploadCloud, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/admin/toast";

/**
 * Self-contained image field: uploads to /api/admin/media and keeps the
 * resulting URL in a hidden input so it submits with the surrounding form.
 */
export function ImageField({
  name,
  label,
  initialUrl,
  hint,
  onChange,
}: {
  name: string;
  label: string;
  initialUrl?: string | null;
  hint?: string;
  onChange?: (url: string) => void;
}) {
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(initialUrl ?? "");
  const [busy, setBusy] = useState(false);

  async function upload(file: File) {
    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.show(data.error ?? "Upload failed.", "error");
        return;
      }
      setUrl(data.url);
      onChange?.(data.url);
    } catch {
      toast.show("Upload failed. Please try again.", "error");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      {hint && <p className="text-xs text-ink-subtle">{hint}</p>}
      <input type="hidden" name={name} value={url} />
      <div className="flex items-center gap-3">
        <div className="h-16 w-24 shrink-0 overflow-hidden rounded-md border border-border bg-background">
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-ink-subtle">
              <UploadCloud className="h-4 w-4" />
            </div>
          )}
        </div>
        <div className="flex gap-2">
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
            ) : url ? (
              "Replace"
            ) : (
              "Upload"
            )}
          </Button>
          {url && (
            <Button type="button" variant="ghost" size="sm" onClick={() => { setUrl(""); onChange?.(""); }}>
              <X className="h-4 w-4" /> Remove
            </Button>
          )}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void upload(f);
        }}
      />
    </div>
  );
}
