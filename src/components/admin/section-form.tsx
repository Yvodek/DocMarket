"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Banner,
  Card,
  Field,
  Input,
  Select,
  Textarea,
  SubmitButton,
} from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";
import type { ActionResult } from "@/lib/admin/form";

export type SectionInitial = {
  parentId?: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  iconKey: string;
  heroSearchHints: string;
  displayOrder: string;
  isActive: boolean;
  showInMegaMenu: boolean;
  seoTitle: string;
  seoDescription: string;
};

export function SectionForm({
  action,
  initial,
  isNew = false,
  parents = [],
}: {
  action: (
    prev: ActionResult | undefined,
    formData: FormData
  ) => Promise<ActionResult>;
  initial: SectionInitial;
  isNew?: boolean;
  parents?: { id: string; name: string }[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [state, formAction] = useActionState(action, undefined);
  const handled = useRef<unknown>(null);

  useEffect(() => {
    if (state && state !== handled.current) {
      handled.current = state;
      toast.fromResult(state);
      if (state.ok) router.refresh();
    }
  }, [state, toast, router]);

  const fe = state && !state.ok ? state.fieldErrors : undefined;

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <Banner result={state} />

      <Card className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="name" required error={fe?.name}>
            <Input id="name" name="name" defaultValue={initial.name} required maxLength={80} />
          </Field>
          <Field label="URL name" htmlFor="slug" error={fe?.slug} hint={isNew ? "Optional. Generated from the name if left blank." : "The URL stays stable when you rename this category, preserving existing links."}>
            <Input id="slug" name="slug" defaultValue={initial.slug} readOnly={!isNew} maxLength={80} />
          </Field>
        </div>
        <Field label="Parent category" htmlFor="parentId" error={fe?.parentId} hint="Choose a main category to nest this page beneath it. Its existing URL stays unchanged."><Select id="parentId" name="parentId" defaultValue={initial.parentId || ""}><option value="">None - main category</option>{parents.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></Field>
        <Field label="Tagline" htmlFor="tagline" error={fe?.tagline}>
          <Input id="tagline" name="tagline" defaultValue={initial.tagline} maxLength={200} />
        </Field>
        <Field label="Description" htmlFor="description" error={fe?.description}>
          <Textarea id="description" name="description" defaultValue={initial.description} rows={3} maxLength={2000} />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Icon key"
            htmlFor="iconKey"
            hint="A lucide icon name. Blank uses the section default."
            error={fe?.iconKey}
          >
            <Input id="iconKey" name="iconKey" defaultValue={initial.iconKey} maxLength={40} />
          </Field>
          <Field label="Display order" htmlFor="displayOrder" error={fe?.displayOrder}>
            <Input id="displayOrder" name="displayOrder" inputMode="numeric" defaultValue={initial.displayOrder} />
          </Field>
        </div>
        <Field
          label="Hero search hints"
          htmlFor="heroSearchHints"
          hint="Comma-separated example searches shown on the section page."
        >
          <Input id="heroSearchHints" name="heroSearchHints" defaultValue={initial.heroSearchHints} />
        </Field>
        <div className="flex flex-wrap gap-5">
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="isActive" defaultChecked={initial.isActive} className="h-4 w-4 rounded border-border-strong" />
            Active
          </label>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="showInMegaMenu" defaultChecked={initial.showInMegaMenu} className="h-4 w-4 rounded border-border-strong" />
            Show in navigation menu
          </label>
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">SEO</h2>
        <Field label="Meta title" htmlFor="seoTitle" error={fe?.seoTitle}>
          <Input id="seoTitle" name="seoTitle" defaultValue={initial.seoTitle} maxLength={70} />
        </Field>
        <Field label="Meta description" htmlFor="seoDescription" error={fe?.seoDescription}>
          <Textarea id="seoDescription" name="seoDescription" defaultValue={initial.seoDescription} rows={2} maxLength={180} />
        </Field>
      </Card>

      <div className="flex justify-end">
        <SubmitButton pendingText="Saving…">{isNew ? "Create category" : "Save category"}</SubmitButton>
      </div>
    </form>
  );
}
