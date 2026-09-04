"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, Loader2, Copy, Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/lib/format";
import { useToast } from "@/components/admin/toast";
import { deleteMediaAsset, updateMediaAlt } from "./actions";

type Asset = {
  id: string;
  url: string;
  originalName: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  alt: string | null;
  folder: string | null;
};

function Tile({ asset }: { asset: Asset }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);
  const [alt, setAlt] = useState(asset.alt ?? "");

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface">
      <div className="aspect-[4/3] w-full bg-background">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset.url} alt={asset.alt ?? ""} className="h-full w-full object-cover" />
      </div>
      <div className="flex flex-col gap-2 p-2.5 text-xs">
        <p className="truncate font-medium text-ink" title={asset.originalName}>
          {asset.originalName}
        </p>
        <p className="text-ink-subtle">
          {asset.width && asset.height ? `${asset.width}×${asset.height} · ` : ""}
          {formatFileSize(asset.sizeBytes)}
          
        </p>
        <input
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          onBlur={() => {
            if (alt !== (asset.alt ?? ""))
              startTransition(async () => {
                const res = await updateMediaAlt(asset.id, alt);
                if (!res.ok) toast.show(res.error, "error");
              });
          }}
          placeholder="Alt text"
          className="w-full rounded border border-border-strong bg-background px-2 py-1"
        />
        <div className="flex gap-1">
          <button
            className="flex flex-1 items-center justify-center gap-1 rounded border border-border-strong py-1 hover:bg-background"
            onClick={() => {
              navigator.clipboard?.writeText(asset.url);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copied ? "Copied" : "URL"}
          </button>
          <button
            className="flex items-center justify-center rounded border border-border-strong px-2 py-1 text-ink-muted hover:text-danger"
            disabled={pending}
            onClick={() => {
              if (confirm(`Delete "${asset.originalName}"?`))
                startTransition(async () => {
                  const res = await deleteMediaAsset(asset.id);
                  toast.fromResult(res);
                  if (res.ok) router.refresh();
                });
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function MediaClient({ assets }: { assets: Asset[] }) {
  const router = useRouter();
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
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
      toast.show(data.message ?? "Uploaded ✓", "success");
      router.refresh();
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Uploading…
            </>
          ) : (
            <>
              <UploadCloud className="h-4 w-4" /> Upload image
            </>
          )}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
          }}
        />
      </div>

      {assets.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-surface py-16 text-center text-sm text-ink-subtle">
          No images yet. Upload one, or add covers to your documents.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {assets.map((a) => (
            <Tile key={a.id} asset={a} />
          ))}
        </div>
      )}
    </div>
  );
}
