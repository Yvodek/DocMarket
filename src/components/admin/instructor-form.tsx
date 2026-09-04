"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { useTransition } from "react";
import {
  Banner,
  Card,
  Field,
  Input,
  Textarea,
  SubmitButton,
} from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { ImageField } from "@/components/admin/image-field";
import { useToast } from "@/components/admin/toast";
import type { ActionResult } from "@/lib/admin/form";
import { deleteInstructor } from "@/app/admin/(protected)/instructors/actions";

export type InstructorInitial = {
  id?: string;
  name: string;
  slug: string;
  bio: string;
  avatarUrl: string;
  expertise: string;
  isActive: boolean;
};

const EMPTY: InstructorInitial = {
  name: "",
  slug: "",
  bio: "",
  avatarUrl: "",
  expertise: "",
  isActive: true,
};

export function InstructorForm({
  mode,
  action,
  initial,
}: {
  mode: "create" | "edit";
  action: (prev: ActionResult | undefined, formData: FormData) => Promise<ActionResult>;
  initial?: InstructorInitial;
}) {
  const router = useRouter();
  const toast = useToast();
  const data = initial ?? EMPTY;
  const [state, formAction] = useActionState(action, undefined);
  const [pending, start] = useTransition();
  const handled = useRef<unknown>(null);

  useEffect(() => {
    if (state && state !== handled.current) {
      handled.current = state;
      toast.fromResult(state);
      if (state.ok) router.refresh();
    }
  }, [state, toast, router]);

  const fe = state && !state.ok ? state.fieldErrors : undefined;

  function remove() {
    if (!data.id || !confirm(`Delete instructor “${data.name}”?`)) return;
    start(async () => {
      const res = await deleteInstructor(data.id!);
      toast.fromResult(res);
      if (res.ok) router.push("/admin/instructors");
    });
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <Banner result={state} />

      <Card className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="name" required error={fe?.name}>
            <Input id="name" name="name" defaultValue={data.name} required maxLength={120} />
          </Field>
          <Field
            label="Slug"
            htmlFor="slug"
            hint={mode === "create" ? "Leave blank to auto-generate." : undefined}
            error={fe?.slug}
          >
            <Input id="slug" name="slug" defaultValue={data.slug} placeholder="auto" />
          </Field>
        </div>
        <Field label="Expertise" htmlFor="expertise" hint="Short summary shown by their name." error={fe?.expertise}>
          <Input id="expertise" name="expertise" defaultValue={data.expertise} maxLength={200} />
        </Field>
        <Field label="Bio" htmlFor="bio" error={fe?.bio}>
          <Textarea id="bio" name="bio" defaultValue={data.bio} rows={5} />
        </Field>
        <ImageField name="avatarUrl" label="Avatar" initialUrl={data.avatarUrl} hint="Square headshot." />
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" name="isActive" defaultChecked={data.isActive} className="h-4 w-4 rounded border-border-strong" />
          Active — available to assign to classes
        </label>
      </Card>

      <div className="flex items-center justify-between">
        {mode === "edit" ? (
          <Button type="button" variant="ghost" className="text-danger hover:bg-danger-soft" disabled={pending} onClick={remove}>
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        ) : (
          <span />
        )}
        <SubmitButton pendingText="Saving…">
          {mode === "create" ? "Create instructor" : "Save changes"}
        </SubmitButton>
      </div>
    </form>
  );
}
