"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/admin/toast";
import type { ActionResult } from "@/lib/admin/form";
import { createCategory, updateCategory, deleteCategory } from "./actions";

type Section = { id: string; name: string };
type Category = {
  id: string;
  name: string;
  sectionId: string | null;
  description: string;
  displayOrder: number;
  isActive: boolean;
  guideCount: number;
};

const inputCls =
  "h-9 rounded-md border border-border-strong bg-background px-2 text-sm text-ink outline-none focus:border-primary";

function SectionSelect({
  form,
  name,
  defaultValue,
  sections,
}: {
  form?: string;
  name: string;
  defaultValue: string;
  sections: Section[];
}) {
  return (
    <select form={form} name={name} defaultValue={defaultValue} className={inputCls}>
      <option value="">No section</option>
      {sections.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name}
        </option>
      ))}
    </select>
  );
}

export function CategoryManager({
  categories,
  sections,
}: {
  categories: Category[];
  sections: Section[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [createState, createAction] = useActionState(createCategory, undefined);
  const handled = useRef<unknown>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (createState && createState !== handled.current) {
      handled.current = createState;
      toast.fromResult(createState);
      if (createState.ok) {
        formRef.current?.reset();
        router.refresh();
      }
    }
  }, [createState, toast, router]);

  const bySection = new Map<string, Category[]>();
  for (const c of categories) {
    const key = sections.find((s) => s.id === c.sectionId)?.name ?? "No section";
    bySection.set(key, [...(bySection.get(key) ?? []), c]);
  }

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="text-sm font-semibold text-ink">Subcategories</h2>
        <p className="text-xs text-ink-subtle">
          Each one becomes a titled block on its section page, ordered by “Order”.
          The description shows as the block intro. Assign guides to a subcategory
          in the guide editor.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {[...bySection.entries()].map(([sectionName, list]) => (
          <div key={sectionName} className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
              {sectionName}
            </p>
            {list.map((c) => (
              <CategoryRow key={c.id} category={c} sections={sections} />
            ))}
          </div>
        ))}
      </div>

      <form
        ref={formRef}
        action={createAction}
        className="flex flex-col gap-2 rounded-lg border border-dashed border-border p-3"
      >
        <p className="text-xs font-medium text-ink-muted">Add a subcategory</p>
        <div className="flex flex-wrap items-center gap-2">
          <input name="name" placeholder="Name, e.g. “Deadlines & timeline”" required className={`${inputCls} min-w-[12rem] flex-1`} />
          <SectionSelect name="sectionId" defaultValue="" sections={sections} />
          <input name="displayOrder" defaultValue="0" inputMode="numeric" aria-label="Order" className={`${inputCls} w-16`} />
          <label className="flex items-center gap-1.5 text-sm text-ink">
            <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 rounded border-border-strong" />
            Active
          </label>
          <Button type="submit" size="sm">
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>
        <input name="description" placeholder="Short intro shown under the block title (optional)" className={inputCls} />
      </form>
    </Card>
  );
}

function CategoryRow({
  category,
  sections,
}: {
  category: Category;
  sections: Section[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [state, action] = useActionState(
    updateCategory.bind(null, category.id),
    undefined as ActionResult | undefined
  );
  const [pending, start] = useTransition();
  const handled = useRef<unknown>(null);
  const fid = `cat-${category.id}`;

  useEffect(() => {
    if (state && state !== handled.current) {
      handled.current = state;
      toast.fromResult(state);
      if (state.ok) router.refresh();
    }
  }, [state, toast, router]);

  function remove() {
    if (!confirm(`Delete subcategory “${category.name}”?`)) return;
    start(async () => {
      const res = await deleteCategory(category.id);
      toast.fromResult(res);
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
      <form id={fid} action={action} className="hidden" />
      <div className="flex flex-wrap items-center gap-2">
        <input
          form={fid}
          name="name"
          defaultValue={category.name}
          required
          className={`${inputCls} min-w-[12rem] flex-1`}
        />
        <SectionSelect form={fid} name="sectionId" defaultValue={category.sectionId ?? ""} sections={sections} />
        <input
          form={fid}
          name="displayOrder"
          defaultValue={String(category.displayOrder)}
          inputMode="numeric"
          aria-label="Order"
          className={`${inputCls} w-16`}
        />
        <label className="flex items-center gap-1.5 text-sm text-ink">
          <input
            form={fid}
            type="checkbox"
            name="isActive"
            defaultChecked={category.isActive}
            className="h-4 w-4 rounded border-border-strong"
          />
          Active
        </label>
        <span className="text-xs text-ink-subtle">{category.guideCount} guide{category.guideCount === 1 ? "" : "s"}</span>
      </div>
      <input
        form={fid}
        name="description"
        defaultValue={category.description}
        placeholder="Short intro shown under the block title (optional)"
        className={inputCls}
      />
      <div className="flex items-center gap-1.5">
        <Button type="submit" form={fid} size="sm" variant="outline" disabled={pending}>
          Save
        </Button>
        <button
          type="button"
          onClick={remove}
          disabled={pending}
          className="rounded-md p-1.5 text-ink-subtle hover:bg-danger-soft hover:text-danger"
          aria-label="Delete subcategory"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
