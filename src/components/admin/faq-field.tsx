"use client";

import { useState } from "react";
import { Field, Input, Textarea } from "@/components/admin/ui";

type Entry = { q: string; a: string };

function parseEntries(value: string): Entry[] {
  try {
    const entries: unknown = JSON.parse(value || "[]");
    if (!Array.isArray(entries)) return [];
    return entries.filter((entry): entry is Entry =>
      !!entry && typeof entry.q === "string" && typeof entry.a === "string");
  } catch { return []; }
}

export function FaqField({ defaultValue, error }: { defaultValue: string; error?: string }) {
  const [entries, setEntries] = useState(() => parseEntries(defaultValue));
  function update(index: number, key: keyof Entry, value: string) {
    setEntries((current) => current.map((entry, i) => i === index ? { ...entry, [key]: value } : entry));
  }
  return <div className="flex flex-col gap-4">
    <input type="hidden" name="faq" value={JSON.stringify(entries)} />
    {entries.map((entry, index) => <div key={index} className="flex flex-col gap-3 rounded-lg border border-border p-4">
      <Field label={`Question ${index + 1}`} htmlFor={`faq-q-${index}`}>
        <Input id={`faq-q-${index}`} value={entry.q} required maxLength={300} onChange={(event) => update(index, "q", event.target.value)} />
      </Field>
      <Field label="Answer" htmlFor={`faq-a-${index}`}>
        <Textarea id={`faq-a-${index}`} value={entry.a} required maxLength={5000} rows={3} onChange={(event) => update(index, "a", event.target.value)} />
      </Field>
      <button type="button" className="self-start text-sm text-danger" onClick={() => setEntries((current) => current.filter((_, i) => i !== index))}>Remove question {index + 1}</button>
    </div>)}
    {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    <button type="button" disabled={entries.length >= 30} className="self-start rounded-md border border-border-strong px-3 py-2 text-sm text-ink disabled:opacity-50" onClick={() => setEntries((current) => [...current, { q: "", a: "" }])}>Add a question</button>
  </div>;
}
