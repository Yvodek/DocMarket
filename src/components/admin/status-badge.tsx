import { cn } from "@/lib/utils";

type Tone = "neutral" | "success" | "warning" | "danger" | "info";

const TONE: Record<Tone, string> = {
  neutral: "bg-white/[.06] text-ink-muted",
  success: "bg-success-soft text-success",
  warning: "bg-accent-soft text-accent-hover",
  danger: "bg-danger-soft text-danger",
  info: "bg-primary-soft text-primary",
};

function Pill({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        TONE[tone]
      )}
    >
      {children}
    </span>
  );
}

const BOOKING: Record<string, { label: string; tone: Tone }> = {
  PENDING: { label: "Pending", tone: "neutral" },
  PAYMENT_INITIATED: { label: "Awaiting payment", tone: "warning" },
  PAID: { label: "Paid", tone: "success" },
  FAILED: { label: "Failed", tone: "danger" },
  CANCELLED: { label: "Cancelled", tone: "neutral" },
  REFUNDED: { label: "Refunded", tone: "info" },
  EXPIRED: { label: "Expired", tone: "neutral" },
};

const PAYMENT: Record<string, { label: string; tone: Tone }> = {
  PENDING: { label: "Pending", tone: "warning" },
  SUCCESS: { label: "Successful", tone: "success" },
  FAILED: { label: "Failed", tone: "danger" },
  REFUNDED: { label: "Refunded", tone: "info" },
};

const CONTENT: Record<string, { label: string; tone: Tone }> = {
  DRAFT: { label: "Draft", tone: "neutral" },
  PENDING_REVIEW: { label: "In review", tone: "warning" },
  PUBLISHED: { label: "Published", tone: "success" },
  UNPUBLISHED: { label: "Hidden", tone: "warning" },
  ARCHIVED: { label: "Archived", tone: "neutral" },
};

export function BookingStatusBadge({ status }: { status: string }) {
  const s = BOOKING[status] ?? { label: status, tone: "neutral" as Tone };
  return <Pill tone={s.tone}>{s.label}</Pill>;
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const s = PAYMENT[status] ?? { label: status, tone: "neutral" as Tone };
  return <Pill tone={s.tone}>{s.label}</Pill>;
}

export function ContentStatusBadge({ status }: { status: string }) {
  const s = CONTENT[status] ?? { label: status, tone: "neutral" as Tone };
  return <Pill tone={s.tone}>{s.label}</Pill>;
}
