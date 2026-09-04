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
  displayOrder: number;
  isActive: boolean;
  guideCount: number;
};

const inputCls =
  "h-9 rounded-md border border-border-strong bg-background px-2 text-sm text-ink outline-none focus:border-primary";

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

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="text-sm font-semibold text-ink">Guide categories</h2>
        <p className="text-xs text-ink-subtle">Sub-topics inside a section, e.g. FAFSA › “Application”.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-ink-subtle">
              <th className="pb-2 pr-2">Name</th>
              <th className="pb-2 pr-2">Section</th>
              <th className="pb-2 pr-2">Order</th>
              <th className="pb-2 pr-2">Active</th>
              <th className="pb-2 pr-2">Guides</th>
              <th className="pb-2" />
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <CategoryRow key={c.id} category={c} sections={sections} />
            ))}

            <tr>
              <td colSpan={6} className="pt-3">
                <form ref={formRef} action={createAction} className="flex flex-wrap items-center gap-2">
                  <input name="name" placeholder="New category…" required className={`${inputCls} flex-1`} />
                  <select name="sectionId" defaultValue="" className={inputCls}>
                    <option value="">No section</option>
                    {sections.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <input name="displayOrder" defaultValue="0" inputMode="numeric" className={`${inputCls} w-16`} />
                  <label className="flex items-center gap-1.5 text-sm text-ink">
                    <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 rounded border-border-strong" />
                    Active
                  </label>
                  <Button type="submit" size="sm">
                    <Plus className="h-4 w-4" /> Add
                  </Button>
                </form>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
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

  useEffect(() => {
    if (state && state !== handled.current) {
      handled.current = state;
      toast.fromResult(state);
      if (state.ok) router.refresh();
    }
  }, [state, toast, router]);

  function remove() {
    if (!confirm(`Delete category “${category.name}”?`)) return;
    start(async () => {
      const res = await deleteCategory(category.id);
      toast.fromResult(res);
      if (res.ok) router.refresh();
    });
  }

  return (
    <tr className="border-t border-border">
      <td className="py-2 pr-2">
        <form id={`cat-${category.id}`} action={action} className="hidden" />
        <input
          form={`cat-${category.id}`}
          name="name"
          defaultValue={category.name}
          required
          className={`${inputCls} w-full`}
        />
      </td>
      <td className="py-2 pr-2">
        <select form={`cat-${category.id}`} name="sectionId" defaultValue={category.sectionId ?? ""} className={inputCls}>
          <option value="">No section</option>
          {sections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </td>
      <td className="py-2 pr-2">
        <input
          form={`cat-${category.id}`}
          name="displayOrder"
          defaultValue={String(category.displayOrder)}
          inputMode="numeric"
          className={`${inputCls} w-16`}
        />
      </td>
      <td className="py-2 pr-2">
        <input
          form={`cat-${category.id}`}
          type="checkbox"
          name="isActive"
          defaultChecked={category.isActive}
          className="h-4 w-4 rounded border-border-strong"
        />
      </td>
      <td className="py-2 pr-2 text-ink-muted">{category.guideCount}</td>
      <td className="py-2">
        <div className="flex items-center gap-1.5">
          <Button type="submit" form={`cat-${category.id}`} size="sm" variant="outline" disabled={pending}>
            Save
          </Button>
          <button
            type="button"
            onClick={remove}
            disabled={pending}
            className="rounded-md p-1.5 text-ink-subtle hover:bg-danger-soft hover:text-danger"
            aria-label="Delete category"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
