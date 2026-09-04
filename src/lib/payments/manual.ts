import { randomUUID } from "node:crypto";
import type {
  PaymentProvider,
  InitiatePaymentResult,
  VerifyPaymentResult,
  WebhookHandleResult,
} from "@/lib/payments/types";

// Development-only provider. It never marks a payment successful on its
// own - initiatePayment just books a reference. The order stays PENDING
// until something calls handleWebhook with an explicit outcome (the
// "Simulate Payment" button on the order status page, wired to a Server
// Action that runs the exact same fulfillPayment() path a real webhook
// would). This exists so the guest-checkout -> order -> verify -> access
// flow can be exercised end to end without live M-Pesa credentials or a
// public callback URL. Swap PAYMENT_PROVIDER=mpesa once those exist.
export const manualProvider: PaymentProvider = {
  name: "manual",

  async initiatePayment(): Promise<InitiatePaymentResult> {
    return { providerReference: `MANUAL-${randomUUID()}` };
  },

  async verifyPayment(providerReference: string): Promise<VerifyPaymentResult> {
    return { status: "PENDING", providerReference };
  },

  async handleWebhook(payload: unknown): Promise<WebhookHandleResult> {
    const body = payload as { providerReference: string; status: "SUCCESS" | "FAILED"; amount: number };
    return {
      providerReference: body.providerReference,
      status: body.status,
      amount: body.amount,
      currency: "USD",
      raw: payload,
    };
  },

  async refundPayment(): Promise<void> {
    // No-op for the dev provider.
  },
};
