import "server-only";
import type {
  PaymentProvider,
  InitiatePaymentInput,
  InitiatePaymentResult,
  VerifyPaymentResult,
  WebhookHandleResult,
} from "@/lib/payments/types";

const BASE_URL =
  process.env.MPESA_ENV === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";

function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) return `254${digits.slice(1)}`;
  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("7") || digits.startsWith("1")) return `254${digits}`;
  return digits;
}

async function getAccessToken(): Promise<string> {
  const key = process.env.MPESA_CONSUMER_KEY;
  const secret = process.env.MPESA_CONSUMER_SECRET;
  if (!key || !secret) {
    throw new Error("M-Pesa credentials are not configured (MPESA_CONSUMER_KEY / MPESA_CONSUMER_SECRET).");
  }

  const auth = Buffer.from(`${key}:${secret}`).toString("base64");
  const res = await fetch(`${BASE_URL}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${auth}` },
  });

  if (!res.ok) {
    throw new Error(`M-Pesa OAuth request failed with status ${res.status}`);
  }

  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

function buildPassword(shortcode: string, passkey: string, timestamp: string) {
  return Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");
}

function timestampNow() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(
    d.getMinutes()
  )}${pad(d.getSeconds())}`;
}

type StkPushResponse = {
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResponseCode: string;
  ResponseDescription: string;
  CustomerMessage?: string;
};

type StkQueryResponse = {
  ResponseCode: string;
  ResultCode?: string;
  ResultDesc?: string;
};

export type MpesaStkCallback = {
  Body: {
    stkCallback: {
      MerchantRequestID: string;
      CheckoutRequestID: string;
      ResultCode: number;
      ResultDesc: string;
      CallbackMetadata?: {
        Item: { Name: string; Value?: string | number }[];
      };
    };
  };
};

export const mpesaProvider: PaymentProvider = {
  name: "mpesa",

  async initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentResult> {
    const shortcode = process.env.MPESA_SHORTCODE;
    const passkey = process.env.MPESA_PASSKEY;
    const callbackUrl = process.env.MPESA_CALLBACK_URL;

    if (!shortcode || !passkey || !callbackUrl) {
      throw new Error(
        "M-Pesa is not fully configured (MPESA_SHORTCODE / MPESA_PASSKEY / MPESA_CALLBACK_URL)."
      );
    }
    if (!input.phone) {
      throw new Error("A phone number is required for M-Pesa payments.");
    }

    const accessToken = await getAccessToken();
    const timestamp = timestampNow();
    const password = buildPassword(shortcode, passkey, timestamp);
    const phone = normalizePhone(input.phone);

    const res = await fetch(`${BASE_URL}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: Math.round(input.amount),
        PartyA: phone,
        PartyB: shortcode,
        PhoneNumber: phone,
        CallBackURL: callbackUrl,
        AccountReference: input.orderNumber,
        TransactionDesc: input.description.slice(0, 100),
      }),
    });

    const data = (await res.json()) as StkPushResponse;

    if (!res.ok || data.ResponseCode !== "0") {
      throw new Error(data.ResponseDescription || "M-Pesa STK push failed.");
    }

    return { providerReference: data.CheckoutRequestID };
  },

  async verifyPayment(providerReference: string): Promise<VerifyPaymentResult> {
    const shortcode = process.env.MPESA_SHORTCODE;
    const passkey = process.env.MPESA_PASSKEY;
    if (!shortcode || !passkey) {
      throw new Error("M-Pesa is not fully configured.");
    }

    const accessToken = await getAccessToken();
    const timestamp = timestampNow();
    const password = buildPassword(shortcode, passkey, timestamp);

    const res = await fetch(`${BASE_URL}/mpesa/stkpushquery/v1/query`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: providerReference,
      }),
    });

    const data = (await res.json()) as StkQueryResponse;

    if (data.ResultCode === "0") {
      return { status: "SUCCESS", providerReference, raw: data };
    }
    if (data.ResultCode === undefined) {
      return { status: "PENDING", providerReference, raw: data };
    }
    return { status: "FAILED", providerReference, raw: data };
  },

  async handleWebhook(payload: unknown): Promise<WebhookHandleResult> {
    const body = payload as MpesaStkCallback;
    const callback = body?.Body?.stkCallback;
    if (!callback) {
      throw new Error("Invalid M-Pesa callback payload.");
    }

    if (callback.ResultCode !== 0) {
      return {
        providerReference: callback.CheckoutRequestID,
        status: "FAILED",
        raw: payload,
      };
    }

    const items = callback.CallbackMetadata?.Item ?? [];
    const get = (name: string) => items.find((i) => i.Name === name)?.Value;

    return {
      providerReference: callback.CheckoutRequestID,
      status: "SUCCESS",
      amount: Number(get("Amount")),
      currency: "KES",
      raw: payload,
    };
  },

  async refundPayment(): Promise<void> {
    // Daraja has no direct customer-refund API; M-Pesa reversals are a
    // manual/B2C operation typically handled by the business, not exposed
    // here. The admin refund flow (Phase 8+) records the refund in our own
    // system regardless of gateway-side reversal support.
    throw new Error("M-Pesa refunds must be processed manually via Safaricom.");
  },
};
