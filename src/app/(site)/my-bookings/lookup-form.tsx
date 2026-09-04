"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { requestBookingLink } from "./actions";

export function LookupForm() {
  const [state, action, pending] = useActionState(requestBookingLink, undefined);
  return (
    <form action={action} className="flex flex-col gap-3">
      {state && (
        <p
          className={`rounded-md border px-3 py-2 text-sm ${
            state.ok
              ? "border-primary/30 bg-primary-soft text-primary"
              : "border-danger/30 bg-danger-soft text-danger"
          }`}
        >
          {state.message}
        </p>
      )}
      <input
        type="email"
        name="email"
        required
        placeholder="The email you booked with"
        className="h-11 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center justify-center rounded-full bg-primary text-sm font-semibold text-black hover:bg-primary-hover disabled:opacity-60"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Email me my link"}
      </button>
    </form>
  );
}
