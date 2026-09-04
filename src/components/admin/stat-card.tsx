import Link from "next/link";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  sub,
  href,
  className,
}: {
  label: string;
  value: string;
  sub?: string;
  href?: string;
  className?: string;
}) {
  const inner = (
    <>
      <p className="text-xs font-medium uppercase tracking-wide text-ink-subtle">
        {label}
      </p>
      <p className="mt-1.5 text-2xl font-semibold text-ink">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-ink-muted">{sub}</p>}
    </>
  );

  const base =
    "block rounded-lg border border-border bg-surface p-4 shadow-card";

  return href ? (
    <Link href={href} className={cn(base, "transition-colors hover:border-border-strong", className)}>
      {inner}
    </Link>
  ) : (
    <div className={cn(base, className)}>{inner}</div>
  );
}

export function MiniBarChart({
  data,
  className,
}: {
  data: { date: string; revenue: number }[];
  className?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.revenue));
  return (
    <div className={cn("flex items-end gap-1", className)}>
      {data.map((d) => {
        const pct = Math.round((d.revenue / max) * 100);
        return (
          <div
            key={d.date}
            className="group relative flex-1"
            title={`${d.date}: ${d.revenue.toLocaleString()}`}
          >
            <div
              className="w-full rounded-sm bg-primary/80 transition-colors group-hover:bg-primary"
              style={{ height: `${Math.max(2, pct)}%`, minHeight: 2 }}
            />
          </div>
        );
      })}
    </div>
  );
}
