"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteSection } from "./actions";

export function DeleteSection({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return <div className="mt-6 rounded-lg border border-border p-5">
    <h2 className="font-semibold">Delete category</h2>
    <p className="my-2 text-sm text-ink-muted">Move or remove its content and subcategories first. To temporarily hide the category, uncheck Active above.</p>
    <button type="button" disabled={pending} className="rounded-md border border-danger px-4 py-2 text-sm text-danger disabled:opacity-50" onClick={() => {
      if (!window.confirm(`Permanently delete the empty category “${name}”?`)) return;
      start(async () => {
        const result = await deleteSection(id);
        if (!result.ok) setError(result.error);
        else { router.push("/admin/sections"); router.refresh(); }
      });
    }}>{pending ? "Deleting…" : "Delete category"}</button>
    {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
  </div>;
}
