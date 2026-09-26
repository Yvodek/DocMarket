"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MoreHorizontal } from "lucide-react";
import { useToast } from "@/components/admin/toast";
import type { ActionResult } from "@/lib/admin/form";

export type RowAction =
  | { kind: "link"; label: string; href: string; external?: boolean }
  | {
      kind: "action";
      label: string;
      run: () => Promise<ActionResult>;
      danger?: boolean;
      confirm?: string;
      redirect?: string;
    };

export function RowActions({ actions }: { actions: RowAction[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();

  function invoke(a: Extract<RowAction, { kind: "action" }>) {
    if (a.confirm && !confirm(a.confirm)) return;
    start(async () => {
      const res = await a.run();
      toast.fromResult(res);
      if (res.ok) {
        if (a.redirect) router.push(a.redirect);
        else router.refresh();
      }
    });
  }

  return (
    <details className="group relative">
      <summary aria-label="Actions" className="flex cursor-pointer list-none items-center justify-center rounded-md p-1.5 text-ink-muted hover:bg-white/[.06]">
        <MoreHorizontal className="h-4 w-4" />
      </summary>
      <div className="absolute right-0 z-30 mt-1 w-48 rounded-md border border-border bg-surface py-1 shadow-card-hover">
        {actions.map((a, i) =>
          a.kind === "link" ? (
            a.external ? (
              <a key={i} href={a.href} target="_blank" rel="noreferrer" className="menu-item">
                {a.label}
              </a>
            ) : (
              <Link key={i} href={a.href} className="menu-item">
                {a.label}
              </Link>
            )
          ) : (
            <button
              key={i}
              type="button"
              disabled={pending}
              onClick={() => invoke(a)}
              className={`menu-item w-full ${a.danger ? "text-danger" : ""}`}
            >
              {a.label}
            </button>
          )
        )}
      </div>
    </details>
  );
}
