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
import { ImageField } from "@/components/admin/image-field";
import { MarkdownField } from "@/components/admin/markdown-field";
import { useToast } from "@/components/admin/toast";
import { CLASS_CATEGORIES } from "@/lib/admin/content-schema";
import type { ActionResult } from "@/lib/admin/form";

type Ref = { id: string; name: string };

export type ClassInitial = {
  title: string;
  slug: string;
  description: string;
  category: string;
  level: string;
  durationMinutes: string;
  price: string;
  currency: string;
  whatYouLearn: string;
  requirements: string;
  coverImageUrl: string;
  instructorId: string | null;
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
};

const EMPTY: ClassInitial = {
  title: "",
  slug: "",
  description: "",
  category: "REMOTE_WORK",
  level: "BEGINNER",
  durationMinutes: "60",
  price: "0",
  currency: "USD",
  whatYouLearn: "",
  requirements: "",
  coverImageUrl: "",
  instructorId: null,
  featured: false,
  seoTitle: "",
  seoDescription: "",
};

const LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

export function ClassForm({
  mode,
  action,
  initial,
  instructors,
}: {
  mode: "create" | "edit";
  action: (prev: ActionResult | undefined, formData: FormData) => Promise<ActionResult>;
  initial?: ClassInitial;
  instructors: Ref[];
}) {
  const router = useRouter();
  const toast = useToast();
  const data = initial ?? EMPTY;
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
        <h2 className="text-sm font-semibold text-ink">Basics</h2>
        <Field label="Title" htmlFor="title" required error={fe?.title}>
          <Input id="title" name="title" defaultValue={data.title} required maxLength={180} />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Slug"
            htmlFor="slug"
            hint={mode === "create" ? "Leave blank to auto-generate." : "Changes the public URL."}
            error={fe?.slug}
          >
            <Input id="slug" name="slug" defaultValue={data.slug} placeholder="auto" />
          </Field>
          <Field label="Instructor" htmlFor="instructorId">
            <Select id="instructorId" name="instructorId" defaultValue={data.instructorId ?? ""}>
              <option value="">— None —</option>
              {instructors.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <Field label="Category" htmlFor="category" required error={fe?.category}>
            <Select id="category" name="category" defaultValue={data.category} required>
              {CLASS_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c.replace(/_/g, " ").toLowerCase()}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Level" htmlFor="level">
            <Select id="level" name="level" defaultValue={data.level}>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l[0] + l.slice(1).toLowerCase()}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Duration (min)" htmlFor="durationMinutes" required error={fe?.durationMinutes}>
            <Input id="durationMinutes" name="durationMinutes" inputMode="numeric" defaultValue={data.durationMinutes} required />
          </Field>
          <Field label="Price" htmlFor="price" hint="0 = free" error={fe?.price}>
            <Input id="price" name="price" defaultValue={data.price} placeholder="0" />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Currency" htmlFor="currency" error={fe?.currency}>
            <Input id="currency" name="currency" defaultValue={data.currency} maxLength={3} />
          </Field>
          <label className="flex items-center gap-2 pt-6 text-sm text-ink">
            <input type="checkbox" name="featured" defaultChecked={data.featured} className="h-4 w-4 rounded border-border-strong" />
            Feature on the classes page
          </label>
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">Content</h2>
        <MarkdownField
          name="description"
          label="Description"
          defaultValue={data.description}
          required
          hint="What the class covers. Keep it to lawful, legitimate guidance."
        />
        <Field label="What you'll learn" htmlFor="whatYouLearn" hint="One point per line." error={fe?.whatYouLearn}>
          <Textarea id="whatYouLearn" name="whatYouLearn" defaultValue={data.whatYouLearn} rows={4} />
        </Field>
        <Field label="Requirements" htmlFor="requirements" error={fe?.requirements}>
          <Textarea id="requirements" name="requirements" defaultValue={data.requirements} rows={3} />
        </Field>
        <ImageField name="coverImageUrl" label="Cover image" initialUrl={data.coverImageUrl} />
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold text-ink">SEO</h2>
        <Field label="Meta title" htmlFor="seoTitle" hint="Falls back to the class title." error={fe?.seoTitle}>
          <Input id="seoTitle" name="seoTitle" defaultValue={data.seoTitle} maxLength={70} />
        </Field>
        <Field label="Meta description" htmlFor="seoDescription" error={fe?.seoDescription}>
          <Textarea id="seoDescription" name="seoDescription" defaultValue={data.seoDescription} rows={2} maxLength={180} />
        </Field>
      </Card>

      <div className="flex justify-end">
        <SubmitButton pendingText="Saving…">
          {mode === "create" ? "Create draft" : "Save changes"}
        </SubmitButton>
      </div>
    </form>
  );
}
