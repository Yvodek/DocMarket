import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { verifyStripeSignature, stripeProvider } from "@/lib/payments/stripe";
import { fulfillPayment } from "@/lib/payment-fulfillment";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Stripe calls this after a Checkout Session completes/expires. The
// signature is verified against the raw request body before anything
// else runs. fulfillPayment() is idempotent, so Stripe retries are safe.
export async function POST(request: Request) {
  const raw = await request.text();
  const head = await headers();

  let event;
  try {
    event = verifyStripeSignature(raw, head.get("stripe-signature"));
  } catch (err) {
    console.error("[webhook:stripe] signature check failed:", err);
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  try {
    const result = await stripeProvider.handleWebhook(event);
    await fulfillPayment({
      provider: "stripe",
      providerReference: result.providerReference,
      status: result.status,
      amount: result.amount,
      currency: result.currency,
      raw: result.raw,
    });
  } catch (err) {
    console.error("[webhook:stripe] processing failed:", err);
  }

  return NextResponse.json({ received: true });
}
