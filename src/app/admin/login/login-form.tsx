"use client";

import { useActionState } from "react";
import { Banner, Field, Input, SubmitButton } from "@/components/admin/ui";
import { signIn } from "@/app/admin/login/actions";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signIn, undefined);

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next ?? "/admin"} />
      <Banner result={state} />

      <Field label="Email" htmlFor="email" required>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          autoFocus
          required
          placeholder="you@example.com"
        />
      </Field>

      <Field label="Password" htmlFor="password" required>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Your password"
        />
      </Field>

      <SubmitButton className="mt-1 w-full" size="lg" pendingText="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  );
}
