"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Check } from "lucide-react";
import { Card } from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";
import { renameTag, deleteTag } from "./actions";

type Tag = { id: string; name: string; guideCount: number };

export function TagManager({ tags }: { tags: Tag[] }) {
  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="text-sm font-semibold text-ink">Tags</h2>
        <p className="text-xs text-ink-subtle">
          Free-form labels on guides. Deleting a tag removes it from every guide.
        </p>
      </div>
      {tags.length === 0 ? (
        <p className="text-sm text-ink-subtle">No tags yet — they’re created as you tag guides.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {tags.map((t) => (
            <TagRow key={t.id} tag={t} />
          ))}
        </ul>
      )}
    </Card>
  );
}

function TagRow({ tag }: { tag: Tag }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [name, setName] = useState(tag.name);
  const [original, setOriginal] = useState(tag.name);

  function save() {
    if (name.trim() === original || name.trim().length < 2) return;
    start(async () => {
      const fd = new FormData();
      fd.set("name", name.trim());
      const res = await renameTag(tag.id, undefined, fd);
      toast.fromResult(res);
      if (res.ok) {
        setOriginal(name.trim());
        router.refresh();
      }
    });
  }

  function remove() {
    if (!confirm(`Delete tag “${tag.name}”?`)) return;
    start(async () => {
      const res = await deleteTag(tag.id);
      toast.fromResult(res);
      if (res.ok) router.refresh();
    });
  }

  const changed = name.trim() !== original && name.trim().length >= 2;

  return (
    <li className="flex items-center gap-2 py-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && save()}
        className="h-9 flex-1 rounded-md border border-border-strong bg-background px-2 text-sm text-ink outline-none focus:border-primary"
      />
      <span className="w-16 shrink-0 text-right text-xs text-ink-subtle">{tag.guideCount} guide{tag.guideCount === 1 ? "" : "s"}</span>
      <button
        type="button"
        onClick={save}
        disabled={!changed || pending}
        className="rounded-md p-1.5 text-ink-subtle enabled:hover:bg-primary-soft enabled:hover:text-primary disabled:opacity-30"
        aria-label="Save tag name"
      >
        <Check className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={remove}
        disabled={pending}
        className="rounded-md p-1.5 text-ink-subtle hover:bg-danger-soft hover:text-danger"
        aria-label="Delete tag"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </li>
  );
}
