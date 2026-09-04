"use client";

import { useState } from "react";
import { renderMarkdown } from "@/lib/markdown";
import { Textarea } from "@/components/admin/ui";

export function MarkdownField({
  name,
  label,
  defaultValue,
  hint,
  rows = 14,
  required,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  hint?: string;
  rows?: number;
  required?: boolean;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [preview, setPreview] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-ink">
          {label}
          {required && <span className="ml-0.5 text-danger">*</span>}
        </span>
        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          className="text-xs font-medium text-primary hover:underline"
        >
          {preview ? "Edit" : "Preview"}
        </button>
      </div>
      {hint && <p className="text-xs text-ink-subtle">{hint}</p>}
      {preview ? (
        <div
          className="prose-guide min-h-40 rounded-md border border-border bg-background p-4 text-sm"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(value) || "<p class='text-ink-subtle'>Nothing to preview.</p>" }}
        />
      ) : (
        <Textarea
          name={name}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={rows}
          required={required}
          className="font-mono text-[13px]"
        />
      )}
      <p className="text-[11px] text-ink-subtle">
        Markdown: <code>## Heading</code>, <code>- list</code>, <code>1. list</code>,{" "}
        <code>**bold**</code>, <code>[text](url)</code>, <code>&gt; quote</code>.
      </p>
    </div>
  );
}
