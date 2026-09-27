"use client";
import { useActionState } from "react";
import { createGuideOrder, submitGuidePayment } from "@/app/(site)/guide-orders/actions";
import { Banner, Field, Input, Select, SubmitButton } from "@/components/admin/ui";
export function GuidePurchaseForm({ guideId, methods }: { guideId: string; methods: { id: string; label: string }[] }) {
  const [state, action] = useActionState(createGuideOrder, undefined);
  return <form action={action} className="space-y-4"><Banner result={state}/><input type="hidden" name="guideId" value={guideId}/><Field label="Your name" htmlFor="buyer-name"><Input id="buyer-name" name="name" required maxLength={100} autoComplete="name"/></Field><Field label="Email" htmlFor="buyer-email"><Input id="buyer-email" name="email" type="email" required maxLength={200} autoComplete="email"/></Field><Field label="Payment method" htmlFor="buyer-method"><Select id="buyer-method" name="methodId" required>{methods.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}</Select></Field><SubmitButton>Get payment instructions</SubmitButton><p className="text-sm text-ink-muted">An admin checks your payment before enabling the full download. No customer account is required.</p></form>;
}
export function PaymentReferenceForm({ token }: { token: string }) {
  const [state, action] = useActionState(submitGuidePayment.bind(null, token), undefined);
  return <form action={action} className="space-y-3"><Banner result={state}/><Field label="Payment transaction reference" htmlFor="payment-reference"><Input id="payment-reference" name="reference" required minLength={4} maxLength={160}/></Field><SubmitButton>I have paid — submit for review</SubmitButton></form>;
}
