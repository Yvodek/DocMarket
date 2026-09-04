"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Ban, RotateCcw } from "lucide-react";
import { Card } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/admin/toast";
import type { ActionResult } from "@/lib/admin/form";
import {
  addSession,
  updateSession,
  setSessionCancelled,
  deleteSession,
} from "./actions";

export type SessionRow = {
  id: string;
  startsAt: string;
  endsAt: string | null;
  seats: number;
  seatsBooked: number;
  meetingUrl: string | null;
  notes: string | null;
  isCancelled: boolean;
};

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

const inputCls =
  "h-9 rounded-md border border-border-strong bg-background px-2 text-sm text-ink outline-none focus:border-primary";

export function SessionManager({
  classId,
  sessions,
}: {
  classId: string;
  sessions: SessionRow[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [state, action] = useActionState(addSession.bind(null, classId), undefined);
  const handled = useRef<unknown>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state && state !== handled.current) {
      handled.current = state;
      toast.fromResult(state);
      if (state.ok) {
        formRef.current?.reset();
        router.refresh();
      }
    }
  }, [state, toast, router]);

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="text-sm font-semibold text-ink">Sessions</h2>
        <p className="text-xs text-ink-subtle">Scheduled live dates people can book onto.</p>
      </div>

      {sessions.length > 0 && (
        <ul className="flex flex-col divide-y divide-border">
          {sessions.map((s) => (
            <SessionRowItem key={s.id} session={s} />
          ))}
        </ul>
      )}

      <form ref={formRef} action={action} className="flex flex-col gap-2 rounded-md border border-dashed border-border p-3">
        <p className="text-xs font-medium text-ink-muted">Add a session</p>
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-xs text-ink-subtle">
            Starts
            <input type="datetime-local" name="startsAt" required className={inputCls} />
          </label>
          <label className="flex flex-col gap-1 text-xs text-ink-subtle">
            Ends (optional)
            <input type="datetime-local" name="endsAt" className={inputCls} />
          </label>
          <label className="flex flex-col gap-1 text-xs text-ink-subtle">
            Seats
            <input name="seats" defaultValue="20" inputMode="numeric" className={`${inputCls} w-20`} />
          </label>
          <Button type="submit" size="sm">
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>
        <input name="meetingUrl" placeholder="Meeting URL (optional)" className={inputCls} />
        <input name="notes" placeholder="Notes (optional)" className={inputCls} />
      </form>
    </Card>
  );
}

function SessionRowItem({ session }: { session: SessionRow }) {
  const router = useRouter();
  const toast = useToast();
  const [state, action] = useActionState(
    updateSession.bind(null, session.id),
    undefined as ActionResult | undefined
  );
  const [pending, start] = useTransition();
  const handled = useRef<unknown>(null);
  const fid = `sess-${session.id}`;

  useEffect(() => {
    if (state && state !== handled.current) {
      handled.current = state;
      toast.fromResult(state);
      if (state.ok) router.refresh();
    }
  }, [state, toast, router]);

  function act(fn: () => Promise<ActionResult>, confirmMsg?: string) {
    if (confirmMsg && !confirm(confirmMsg)) return;
    start(async () => {
      const res = await fn();
      toast.fromResult(res);
      if (res.ok) router.refresh();
    });
  }

  return (
    <li className={`flex flex-col gap-2 py-3 ${session.isCancelled ? "opacity-60" : ""}`}>
      <form id={fid} action={action} className="hidden" />
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-xs text-ink-subtle">
          Starts
          <input form={fid} type="datetime-local" name="startsAt" defaultValue={toLocalInput(session.startsAt)} required className={inputCls} />
        </label>
        <label className="flex flex-col gap-1 text-xs text-ink-subtle">
          Ends
          <input form={fid} type="datetime-local" name="endsAt" defaultValue={toLocalInput(session.endsAt)} className={inputCls} />
        </label>
        <label className="flex flex-col gap-1 text-xs text-ink-subtle">
          Seats
          <input form={fid} name="seats" defaultValue={String(session.seats)} inputMode="numeric" className={`${inputCls} w-20`} />
        </label>
        <span className="pb-2 text-xs text-ink-subtle">{session.seatsBooked} booked</span>
        {session.isCancelled && <span className="pb-2 text-xs font-medium text-danger">Cancelled</span>}
      </div>
      <input form={fid} name="meetingUrl" defaultValue={session.meetingUrl ?? ""} placeholder="Meeting URL" className={inputCls} />
      <input form={fid} name="notes" defaultValue={session.notes ?? ""} placeholder="Notes" className={inputCls} />
      <div className="flex items-center gap-1.5">
        <Button type="submit" form={fid} size="sm" variant="outline" disabled={pending}>
          Save
        </Button>
        {session.isCancelled ? (
          <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => act(() => setSessionCancelled(session.id, false))}>
            <RotateCcw className="h-4 w-4" /> Restore
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={pending}
            onClick={() => act(() => setSessionCancelled(session.id, true), "Cancel this session? Booked attendees should be notified.")}
          >
            <Ban className="h-4 w-4" /> Cancel
          </Button>
        )}
        {session.seatsBooked === 0 && (
          <button
            type="button"
            onClick={() => act(() => deleteSession(session.id), "Delete this session?")}
            disabled={pending}
            className="rounded-md p-1.5 text-ink-subtle hover:bg-danger-soft hover:text-danger"
            aria-label="Delete session"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </li>
  );
}
