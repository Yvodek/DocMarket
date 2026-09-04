import type { PaymentProvider } from "@/lib/payments/types";
import { mpesaProvider } from "@/lib/payments/mpesa";
import { manualProvider } from "@/lib/payments/manual";
import { stripeProvider, isStripeConfigured } from "@/lib/payments/stripe";

const providers: Record<string, PaymentProvider> = {
  mpesa: mpesaProvider,
  manual: manualProvider,
  stripe: stripeProvider,
};

function defaultKey(): string {
  return process.env.PAYMENT_PROVIDER ?? "manual";
}

/**
 * Resolve the provider for a checkout. `method` is what the shopper
 * picked ("mpesa" | "card"); when omitted or unknown, the env default is
 * used. This lets M-Pesa and card run side by side.
 */
export function getPaymentProvider(method?: string): PaymentProvider {
  let key: string;
  if (method === "card" && isStripeConfigured()) key = "stripe";
  else if (method === "mpesa") key = "mpesa";
  else key = defaultKey();

  const provider = providers[key];
  if (!provider) throw new Error(`Unknown payment provider "${key}".`);
  return provider;
}

export function getProviderByName(name: string): PaymentProvider {
  const p = providers[name];
  if (!p) throw new Error(`Unknown payment provider "${name}".`);
  return p;
}

export type PaymentMethodOption = {
  id: "mpesa" | "card";
  label: string;
  available: boolean;
};

/** Which payment methods the storefront checkout should offer. */
export function getPaymentMethods(): PaymentMethodOption[] {
  const key = defaultKey();
  return [
    {
      id: "mpesa",
      label: "M-Pesa",
      available: key === "mpesa" || key === "manual",
    },
    { id: "card", label: "Card", available: isStripeConfigured() },
  ];
}

export type { PaymentProvider } from "@/lib/payments/types";
