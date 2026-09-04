"use client";

import { useActionState } from "react";
import { Banner, Field, Input, SubmitButton } from "@/components/admin/ui";
import { changePassword } from "./actions";

export function ChangePasswordForm() {
  const [state, action] = useActionState(changePassword, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <Banner result={state} />
      <Field label="Current password" htmlFor="current" required>
        <Input id="current" name="current" type="password" autoComplete="current-password" required />
      </Field>
      <Field
        label="New password"
        htmlFor="new"
        required
        hint="At least 10 characters, with upper, lower and a number."
      >
        <Input id="new" name="next" type="password" autoComplete="new-password" required />
      </Field>
      <Field label="Confirm new password" htmlFor="confirm" required>
        <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required />
      </Field>
      <SubmitButton className="mt-1 w-full" size="lg" pendingText="Saving…">
        Update password
      </SubmitButton>
    </form>
  );
}
