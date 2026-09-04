"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Play, Loader2 } from "lucide-react";
import { Banner, Card, SubmitButton } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/admin/toast";
import { updateAutomations, runAutomationsNow } from "./actions";

type Settings = {
  autoExpireStaleBookings: boolean;
  autoPublishScheduled: boolean;
};

export function AutomationsForm({
  settings,
  cronUrl,
  cronConfigured,
}: {
  settings: Settings;
  cronUrl: string;
  cronConfigured: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [state, action] = useActionState(updateAutomations, undefined);
  const [pending, startTransition] = useTransition();
  const handled = useRef<unknown>(null);

  useEffect(() => {
    if (state && state !== handled.current) {
      handled.current = state;
      toast.fromResult(state);
      if (state.ok) router.refresh();
    }
  }, [state, toast, router]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <form action={action}>
        <Card className="flex flex-col gap-5">
          <Banner result={state} />

          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              name="autoExpireStaleBookings"
              value="true"
              defaultChecked={settings.autoExpireStaleBookings}
              className="mt-0.5"
            />
            <span>
              <span className="font-medium text-ink">Expire abandoned bookings</span>
              <span className="block text-xs text-ink-subtle">
                Bookings that never get paid are marked “Expired” after their
                hold window, freeing the seat.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              name="autoPublishScheduled"
              value="true"
              defaultChecked={settings.autoPublishScheduled}
              className="mt-0.5"
            />
            <span>
              <span className="font-medium text-ink">Publish scheduled guides</span>
              <span className="block text-xs text-ink-subtle">
                Guides with a scheduled publish time go live automatically when
                that time arrives.
              </span>
            </span>
          </label>

          <p className="text-xs text-ink-subtle">
            A ~24-hour reminder email is also sent to booked attendees before
            each class session.
          </p>

          <div className="flex justify-end">
            <SubmitButton pendingText="Saving…">Save</SubmitButton>
          </div>
        </Card>
      </form>

      <Card className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-ink">Schedule</h2>
        <p className="text-xs text-ink-subtle">
          These jobs run when this URL is called. Point a scheduler (your host&apos;s
          cron, GitHub Actions, or a system crontab) at it every 15–60 minutes:
        </p>
        <code className="block overflow-x-auto rounded-md bg-background px-3 py-2 text-xs text-ink">
          curl -H &quot;Authorization: Bearer $CRON_SECRET&quot; {cronUrl}
        </code>
        {!cronConfigured && (
          <p className="text-xs text-danger">
            Set <code>CRON_SECRET</code> in your environment to enable the schedule
            endpoint.
          </p>
        )}
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const res = await runAutomationsNow();
                toast.fromResult(res);
                if (res.ok) router.refresh();
              })
            }
          >
            {pending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Running…
              </>
            ) : (
              <>
                <Play className="h-4 w-4" /> Run now
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}
