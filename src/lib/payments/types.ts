// Payment abstraction (spec section 15). Every provider implements this
// interface so the order/checkout system never has to know which gateway
// is behind it. Add new providers by implementing this interface and
// registering them in ./index.ts - nothing else in the app changes.

export type InitiatePaymentInput = {
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: string;
  phone?: string;
  email: string;
  description: string;
};

export type InitiatePaymentResult = {
  /** The reference to store on the Payment row and match a later webhook against. */
  providerReference: string;
  /** Optional data the checkout UI needs (e.g. a redirect URL for card providers). */
  redirectUrl?: string;
};

export type VerifyPaymentResult = {
  status: "SUCCESS" | "FAILED" | "PENDING";
  providerReference: string;
  amount?: number;
  currency?: string;
  raw?: unknown;
};

export type WebhookHandleResult = {
  /** The providerReference this webhook event refers to, so we can look up the Payment/Order. */
  providerReference: string;
  status: "SUCCESS" | "FAILED";
  amount?: number;
  currency?: string;
  raw: unknown;
};

export interface PaymentProvider {
  readonly name: string;

  initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentResult>;

  verifyPayment(providerReference: string): Promise<VerifyPaymentResult>;

  /** Parses a raw webhook/callback payload into a normalized result. Does not mutate the DB. */
  handleWebhook(payload: unknown): Promise<WebhookHandleResult>;

  refundPayment(providerReference: string, amount: number): Promise<void>;
}
