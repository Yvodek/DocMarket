"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Copy, KeyRound, LogOut, Check } from "lucide-react";
import {
  Banner,
  Card,
  Field,
  Input,
  Select,
  SubmitButton,
} from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/admin/toast";
import {
  ADMIN_ROLES,
  ROLE_LABELS,
  ROLE_DESCRIPTIONS,
  type AdminRole,
} from "@/lib/auth/roles";
import {
  inviteAdmin,
  updateAdminRole,
  setAdminActive,
  resetAdminPassword,
  signOutAdminEverywhere,
} from "./actions";

type Admin = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  activeSessions: number;
};

function TempPasswordNotice({ email, password }: { email: string; password: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-md border border-accent/40 bg-accent-soft p-3 text-sm">
      <p className="font-medium text-accent-hover">
        Share this temporary password with {email}. It won&apos;t be shown again.
      </p>
      <div className="mt-2 flex items-center gap-2">
        <code className="rounded bg-surface px-2 py-1 font-mono text-ink">
          {password}
        </code>
        <button
          type="button"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          onClick={() => {
            navigator.clipboard?.writeText(password);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-1 text-xs text-ink-muted">
        They&apos;ll be asked to set their own password on first sign-in.
      </p>
    </div>
  );
}

function InviteForm({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const [state, action] = useActionState(inviteAdmin, undefined);
  const handled = useRef<unknown>(null);

  useEffect(() => {
    if (state && state !== handled.current) {
      handled.current = state;
      if (state.ok) {
        toast.show(state.message ?? "Admin added.", "success");
        router.refresh();
      } else {
        toast.show(state.error, "error");
      }
    }
  }, [state, toast, router]);

  const fe = state && !state.ok ? state.fieldErrors : undefined;
  const created = state?.ok ? state.data : undefined;

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold text-ink">Add a team member</h2>
      {created ? (
        <>
          <TempPasswordNotice email={created.email} password={created.tempPassword} />
          <div className="flex justify-end">
            <Button size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        </>
      ) : (
        <form action={action} className="flex flex-col gap-3">
          <Banner result={state} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Name" htmlFor="t-name" required error={fe?.name}>
              <Input id="t-name" name="name" required />
            </Field>
            <Field label="Email" htmlFor="t-email" required error={fe?.email}>
              <Input id="t-email" name="email" type="email" required />
            </Field>
          </div>
          <Field label="Role" htmlFor="t-role">
            <Select id="t-role" name="role" defaultValue="SUPPORT">
              {ADMIN_ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]} — {ROLE_DESCRIPTIONS[r]}
                </option>
              ))}
            </Select>
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <SubmitButton size="sm" pendingText="Adding…">
              Add member
            </SubmitButton>
          </div>
        </form>
      )}
    </Card>
  );
}

export function TeamClient({
  admins,
  meId,
}: {
  admins: Admin[];
  meId: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [inviting, setInviting] = useState(false);
  const [reset, setReset] = useState<{ email: string; password: string } | null>(null);

  function run(fn: () => Promise<{ ok: boolean; message?: string; error?: string }>) {
    startTransition(async () => {
      const res = await fn();
      toast.fromResult(res);
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setInviting((v) => !v)}>
          <Plus className="h-4 w-4" /> Add team member
        </Button>
      </div>

      {inviting && <InviteForm onClose={() => setInviting(false)} />}

      {reset && (
        <Card>
          <TempPasswordNotice email={reset.email} password={reset.password} />
          <div className="mt-3 flex justify-end">
            <Button size="sm" variant="outline" onClick={() => setReset(null)}>
              Close
            </Button>
          </div>
        </Card>
      )}

      <Card className="p-0">
        <ul className="divide-y divide-border">
          {admins.map((a) => (
            <li key={a.id} className={`px-4 py-3 ${a.isActive ? "" : "opacity-60"}`}>
              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {a.name}
                    {a.id === meId && (
                      <span className="ml-1.5 text-xs text-ink-subtle">(you)</span>
                    )}
                  </p>
                  <p className="truncate text-xs text-ink-subtle">
                    {a.email} ·{" "}
                    {a.lastLoginAt
                      ? `last in ${new Date(a.lastLoginAt).toLocaleDateString()}`
                      : "never signed in"}
                    {a.activeSessions > 0 && ` · ${a.activeSessions} active session(s)`}
                    {a.mustChangePassword && " · must set password"}
                  </p>
                </div>

                <Select
                  value={a.role}
                  disabled={pending}
                  onChange={(e) => run(() => updateAdminRole(a.id, e.target.value))}
                  className="h-9 w-auto py-1 text-xs"
                >
                  {ADMIN_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </Select>

                <label className="flex items-center gap-1.5 text-xs text-ink-muted">
                  <input
                    type="checkbox"
                    checked={a.isActive}
                    disabled={pending || a.id === meId}
                    onChange={(e) => run(() => setAdminActive(a.id, e.target.checked))}
                  />
                  Active
                </label>

                <button
                  className="rounded p-1.5 text-ink-muted hover:bg-black/[.06]"
                  title="Reset password"
                  disabled={pending}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await resetAdminPassword(a.id);
                      if (res.ok && res.data) {
                        setReset({
                          email: res.data.email,
                          password: res.data.tempPassword,
                        });
                        router.refresh();
                      } else if (!res.ok) {
                        toast.show(res.error, "error");
                      }
                    })
                  }
                >
                  <KeyRound className="h-4 w-4" />
                </button>
                {a.activeSessions > 0 && (
                  <button
                    className="rounded p-1.5 text-ink-muted hover:bg-black/[.06]"
                    title="Sign out everywhere"
                    disabled={pending}
                    onClick={() => run(() => signOutAdminEverywhere(a.id))}
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h2 className="text-sm font-semibold text-ink">What each role can do</h2>
        <ul className="mt-2 flex flex-col gap-1.5 text-sm text-ink-muted">
          {ADMIN_ROLES.map((r) => (
            <li key={r}>
              <span className="font-medium text-ink">{ROLE_LABELS[r]}</span> —{" "}
              {ROLE_DESCRIPTIONS[r]}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
