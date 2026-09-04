"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Mail, CheckCircle2, XCircle, Undo2 } from "lucide-react";
import { Card } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/admin/toast";
import type { ActionResult } from "@/lib/admin/form";
import {
  resendConfirmation,
  markBookingPaid,
  cancelBooking,
  refundBooking,
} from "../actions";

export function BookingActions({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();

  function run(fn: () => Promise<ActionResult>, confirmMsg?: string) {
    if (confirmMsg && !confirm(confirmMsg)) return;
    start(async () => {
      const res = await fn();
      toast.fromResult(res);
      if (res.ok) router.refresh();
    });
  }

  const closed = status === "CANCELLED" || status === "REFUNDED" || status === "EXPIRED";

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-ink">Actions</h2>
      <div className="flex flex-wrap gap-2">
        {status === "PAID" && (
          <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => run(() => resendConfirmation(id))}>
            <Mail className="h-4 w-4" /> Resend confirmation
          </Button>
        )}
        {(status === "PENDING" || status === "PAYMENT_INITIATED" || status === "FAILED" || status === "EXPIRED") && (
          <Button
            type="button"
            size="sm"
            disabled={pending}
            onClick={() => run(() => markBookingPaid(id), "Mark this booking as paid? A confirmation email will be sent.")}
          >
            <CheckCircle2 className="h-4 w-4" /> Mark as paid
          </Button>
        )}
        {status === "PAID" && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => run(() => refundBooking(id), "Refund this booking? This frees the seat.")}
          >
            <Undo2 className="h-4 w-4" /> Refund
          </Button>
        )}
        {!closed && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="text-danger hover:bg-danger-soft"
            disabled={pending}
            onClick={() => run(() => cancelBooking(id), "Cancel this booking?")}
          >
            <XCircle className="h-4 w-4" /> Cancel
          </Button>
        )}
      </div>
      <p className="text-xs text-ink-subtle">
        Gateway refunds are attempted automatically for card/M-Pesa payments; otherwise refund the provider manually.
      </p>
    </Card>
  );
}
