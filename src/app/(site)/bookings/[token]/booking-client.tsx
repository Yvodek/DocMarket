"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { simulateBookingPayment } from "@/app/(site)/classes/[slug]/book/actions";

export function StatusPoller({ token }: { token: string }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(async () => {
      try {
        const res = await fetch(`/api/bookings/${token}/status`, { cache: "no-store" });
        const data = await res.json();
        if (data.status && data.status !== "PAYMENT_INITIATED") router.refresh();
      } catch {
        /* keep polling */
      }
    }, 3000);
    return () => clearInterval(id);
  }, [token, router]);
  return null;
}

export function SimulatePanel({ token }: { token: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [done, setDone] = useState(false);
  return (
    <div className="rounded-md border border-dashed border-border-strong bg-surface p-4 text-center">
      <p className="text-xs text-ink-subtle">
        Dev mode — no real gateway configured.
      </p>
      <div className="mt-2 flex justify-center gap-2">
        <button
          disabled={pending || done}
          onClick={() =>
            start(async () => {
              await simulateBookingPayment(token, "SUCCESS");
              setDone(true);
              router.refresh();
            })
          }
          className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-black disabled:opacity-60"
        >
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Simulate success"}
        </button>
        <button
          disabled={pending || done}
          onClick={() =>
            start(async () => {
              await simulateBookingPayment(token, "FAILED");
              router.refresh();
            })
          }
          className="rounded-full border border-border-strong px-4 py-1.5 text-xs font-semibold text-ink disabled:opacity-60"
        >
          Simulate failure
        </button>
      </div>
    </div>
  );
}
