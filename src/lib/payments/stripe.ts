import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type {
  PaymentProvider,
  InitiatePaymentInput,
  InitiatePaymentResult,
  VerifyPaymentResult,
  WebhookHandleResult,
} from "@/lib/payments/types";

// Stripe Checkout (hosted payment page). Implemented against Stripe's
// REST API with fetch + form-encoding, so it needs no SDK. Enable by
// setting STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET.

const API = "https://api.stripe.com/v1";

function secretKey(): string {
  const k = process.env.STRIPE_SECRET_KEY;
  if (!k) throw new Error("STRIPE_SECRET_KEY is not set.");
  return k;
}

function form(data: Record<string, string | number | undefined>): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined) p.set(k, String(v));
  }
  return p.toString();
}

async function stripeFetch<T>(
  path: string,
  init?: { method?: string; body?: string }
): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: init?.method ?? "GET",
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: init?.body,
  });
  const json = (await res.json()) as T & { error?: { message?: string } };
  if (!res.ok) {
    throw new Error(json.error?.message || `Stripe request failed (${res.status}).`);
  }
  return json;
}

type StripeSession = {
  id: string;
  url?: string;
  amount_total?: number;
  currency?: string;
  payment_status?: string;
  payment_intent?: string;
  client_reference_id?: string;
  metadata?: Record<string, string>;
};

type StripeEvent = {
  id: string;
  type: string;
  data: { object: StripeSession };
};

// Verifies the `Stripe-Signature` header (t=<ts>,v1=<hmac>) against the
// raw body using STRIPE_WEBHOOK_SECRET. Throws if it doesn't match.
export function verifyStripeSignature(
  rawBody: string,
  signatureHeader: string | null,
  toleranceSeconds = 300
): StripeEvent {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET is not set.");
  if (!signatureHeader) throw new Error("Missing Stripe-Signature header.");

  const parts = Object.fromEntries(
    signatureHeader.split(",").map((kv) => {
      const [k, ...rest] = kv.split("=");
      return [k.trim(), rest.join("=").trim()];
    })
  );
  const timestamp = parts["t"];
  const provided = parts["v1"];
  if (!timestamp || !provided) throw new Error("Malformed Stripe-Signature header.");

  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > toleranceSeconds) {
    throw new Error("Stripe webhook timestamp outside tolerance.");
  }

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(provided);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new Error("Stripe webhook signature mismatch.");
  }

  return JSON.parse(rawBody) as StripeEvent;
}

export const stripeProvider: PaymentProvider = {
  name: "stripe",

  async initiatePayment(
    input: InitiatePaymentInput
  ): Promise<InitiatePaymentResult> {
    const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const session = await stripeFetch<StripeSession>("/checkout/sessions", {
      method: "POST",
      body: form({
        mode: "payment",
        client_reference_id: input.orderNumber,
        "metadata[orderId]": input.orderId,
        "metadata[orderNumber]": input.orderNumber,
        customer_email: input.email,
        success_url: `${base}/orders/${input.orderNumber}`,
        cancel_url: `${base}/orders/${input.orderNumber}`,
        "line_items[0][quantity]": 1,
        "line_items[0][price_data][currency]": input.currency.toLowerCase(),
        "line_items[0][price_data][unit_amount]": Math.round(input.amount * 100),
        "line_items[0][price_data][product_data][name]": input.description.slice(
          0,
          250
        ),
      }),
    });
    return { providerReference: session.id, redirectUrl: session.url };
  },

  async verifyPayment(providerReference: string): Promise<VerifyPaymentResult> {
    const session = await stripeFetch<StripeSession>(
      `/checkout/sessions/${providerReference}`
    );
    const status =
      session.payment_status === "paid"
        ? "SUCCESS"
        : session.payment_status === "unpaid"
          ? "PENDING"
          : "FAILED";
    return {
      status,
      providerReference,
      amount: session.amount_total ? session.amount_total / 100 : undefined,
      currency: session.currency?.toUpperCase(),
      raw: session,
    };
  },

  async handleWebhook(payload: unknown): Promise<WebhookHandleResult> {
    const event = payload as StripeEvent;
    const session = event.data.object;
    if (event.type === "checkout.session.completed") {
      return {
        providerReference: session.id,
        status: session.payment_status === "paid" ? "SUCCESS" : "FAILED",
        amount: session.amount_total ? session.amount_total / 100 : undefined,
        currency: session.currency?.toUpperCase(),
        raw: event,
      };
    }
    // expired / async payment failed
    return {
      providerReference: session.id,
      status: "FAILED",
      raw: event,
    };
  },

  async refundPayment(providerReference: string, amount: number): Promise<void> {
    const session = await stripeFetch<StripeSession>(
      `/checkout/sessions/${providerReference}`
    );
    if (!session.payment_intent) {
      throw new Error("This payment can't be refunded automatically.");
    }
    await stripeFetch("/refunds", {
      method: "POST",
      body: form({
        payment_intent: session.payment_intent,
        amount: Math.round(amount * 100),
      }),
    });
  },
};

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}
