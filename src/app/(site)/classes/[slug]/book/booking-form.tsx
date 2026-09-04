"use client";

import { useActionState, useState } from "react";
import { Loader2, Smartphone, CreditCard } from "lucide-react";
import { brand } from "@/lib/config/brand";
import { startBooking, type BookingState } from "./actions";

const initial: BookingState = { errors: {} };
const inputCls =
  "h-11 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

function money(cents: number, currency: string) {
  return new Intl.NumberFormat(brand.locale, { style: "currency", currency }).format(cents / 100);
}

export function BookingForm({
  slug,
  priceCents,
  currency,
  sessions,
  methods,
}: {
  slug: string;
  priceCents: number;
  currency: string;
  sessions: { id: string; label: string; full: boolean }[];
  methods: { id: "mpesa" | "card"; label: string; available: boolean }[];
}) {
  const [state, action, pending] = useActionState(startBooking, initial);
  const free = priceCents === 0;
  const available = methods.filter((m) => m.available);
  const [method, setMethod] = useState<"mpesa" | "card">(available[0]?.id ?? "mpesa");
  const [sessionId, setSessionId] = useState(
    sessions.find((s) => !s.full)?.id ?? ""
  );

  return (
    <form action={action} className="flex flex-col gap-6">
      <input type="hidden" name="slug" value={slug} />
      {free && <input type="hidden" name="paymentMethod" value="free" />}
      {!free && <input type="hidden" name="paymentMethod" value={method} />}

      {state.errors.form && (
        <div className="rounded-md border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
          {state.errors.form}
        </div>
      )}

      <fieldset className="flex flex-col gap-3">
        <legend className="font-semibold text-ink">Choose a session</legend>
        {sessions.map((s) => (
          <label
            key={s.id}
            className={`flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-sm ${
              sessionId === s.id ? "border-primary bg-primary-soft" : "border-border"
            } ${s.full ? "opacity-40" : ""}`}
          >
            <input
              type="radio"
              name="sessionId"
              value={s.id}
              disabled={s.full}
              checked={sessionId === s.id}
              onChange={() => setSessionId(s.id)}
            />
            <span className="text-ink">{s.label}</span>
            {s.full && <span className="ml-auto text-xs text-danger">Full</span>}
          </label>
        ))}
        {state.errors.session && (
          <p className="text-sm text-danger">{state.errors.session}</p>
        )}
      </fieldset>

      <div className="flex flex-col gap-4">
        <h2 className="font-semibold text-ink">Your details</h2>
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-ink">
            Name <span className="text-danger">*</span>
          </label>
          <input id="name" name="name" required className={inputCls} />
          {state.errors.name && <p className="mt-1 text-sm text-danger">{state.errors.name}</p>}
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink">
            Email <span className="text-danger">*</span>
          </label>
          <input id="email" name="email" type="email" required className={inputCls} />
          {state.errors.email && <p className="mt-1 text-sm text-danger">{state.errors.email}</p>}
          <p className="mt-1.5 text-xs text-ink-subtle">Your class details go here.</p>
        </div>
        {!free && method === "mpesa" && (
          <div>
            <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-ink">
              Phone number
            </label>
            <input id="phone" name="phone" type="tel" placeholder="07XX XXX XXX" className={inputCls} />
            {state.errors.phone && <p className="mt-1 text-sm text-danger">{state.errors.phone}</p>}
          </div>
        )}
      </div>

      {!free && available.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="font-semibold text-ink">Payment</h2>
          {available.map((m) => {
            const Icon = m.id === "mpesa" ? Smartphone : CreditCard;
            return (
              <label
                key={m.id}
                className={`flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-sm ${
                  method === m.id ? "border-primary bg-primary-soft" : "border-border"
                }`}
              >
                <input
                  type="radio"
                  name="__method"
                  checked={method === m.id}
                  onChange={() => setMethod(m.id)}
                />
                <Icon className="h-5 w-5 text-ink-subtle" /> {m.label}
              </label>
            );
          })}
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 items-center justify-center rounded-full bg-primary text-sm font-semibold text-black hover:bg-primary-hover disabled:opacity-60"
      >
        {pending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing…
          </>
        ) : free ? (
          "Confirm booking"
        ) : (
          `Pay ${money(priceCents, currency)}`
        )}
      </button>
    </form>
  );
}
