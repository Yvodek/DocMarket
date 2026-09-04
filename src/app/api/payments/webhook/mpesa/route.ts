import { NextResponse } from "next/server";
import { mpesaProvider } from "@/lib/payments/mpesa";
import { fulfillPayment } from "@/lib/payment-fulfillment";

// Safaricom Daraja calls this URL after an STK Push completes (success or
// failure/cancellation). It must be a publicly reachable HTTPS URL - see
// MPESA_CALLBACK_URL. We always acknowledge with ResultCode 0 once the
// payload is at least parseable, because fulfillPayment() is idempotent -
// there's no harm in Safaricom retrying, and *not* acknowledging just
// causes retries without changing the outcome.
export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Invalid payload" }, { status: 400 });
  }

  try {
    const result = await mpesaProvider.handleWebhook(payload);
    await fulfillPayment({
      provider: "mpesa",
      providerReference: result.providerReference,
      status: result.status,
      amount: result.amount,
      currency: result.currency,
      raw: result.raw,
    });
  } catch (err) {
    console.error("[webhook:mpesa] failed to process callback:", err);
  }

  return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
}
