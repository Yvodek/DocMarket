"use client";

import { useState, useRef } from "react";
import { renderMarkdown } from "@/lib/markdown";
import { Textarea } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/image-field";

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
  const [imageUrl, setImageUrl] = useState("");
  const [imageDescription, setImageDescription] = useState("");
  const editor = useRef<HTMLTextAreaElement>(null);
  function insert(before: string, after = "") {
    const start = editor.current?.selectionStart ?? value.length;
    const end = editor.current?.selectionEnd ?? start;
    setValue(value.slice(0, start) + before + value.slice(start, end) + after + value.slice(end));
    setPreview(false);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <input type="hidden" name={name} value={value} />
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
      {!preview && <div className="flex flex-wrap gap-1" aria-label={`${label} formatting`}>
        {[["Heading", "\n## "], ["Bold", "**", "**"], ["Bullet list", "\n- "], ["Numbered steps", "\n1. "], ["Quote", "\n> "]].map(([text, before, after]) => <button key={text} type="button" onClick={() => insert(before, after)} className="rounded border border-border px-2 py-1 text-xs text-ink-muted hover:text-ink">{text}</button>)}
      </div>}
      {preview ? (
        <div
          className="prose-guide min-h-40 rounded-md border border-border bg-background p-4 text-sm"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(value) || "<p class='text-ink-subtle'>Nothing to preview.</p>" }}
        />
      ) : (
        <Textarea
          ref={editor}
          aria-label={label}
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
      <details className="rounded-md border border-border p-3">
        <summary className="cursor-pointer text-xs text-ink-muted">Insert an image into {label.toLowerCase()}</summary>
        <div className="mt-3 space-y-3">
          <ImageField name={`${name}InlineImage`} label="Upload an image" onChange={setImageUrl} />
          <label className="block text-xs">Image description
            <input value={imageDescription} onChange={(event) => setImageDescription(event.target.value)} className="mt-1 block w-full rounded-md border border-border bg-background p-2 text-sm" />
          </label>
          <button type="button" disabled={!imageUrl || !imageDescription.trim()} className="rounded-md border border-border px-3 py-2 text-xs disabled:opacity-40" onClick={() => {
            const alt = imageDescription.replace(/[\[\]\r\n]/g, " ").trim();
            setValue((current) => `${current}\n\n![${alt}](${imageUrl})\n\n`);
            setPreview(false);
          }}>Insert image at end</button>
        </div>
      </details>
    </div>
  );
}
