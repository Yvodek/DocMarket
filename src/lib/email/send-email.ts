import "server-only";

// Dev-mode placeholder. Phase 5 replaces the body of sendEmail() with a
// real transactional provider (Resend/SendGrid/etc.) - every call site in
// the app already goes through this one function, so that swap touches
// nothing else. For now it logs, so the order->payment->access flow is
// still fully exercised end to end during development.

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

export async function sendEmail(message: EmailMessage): Promise<void> {
  if (process.env.EMAIL_API_KEY) {
    throw new Error(
      "EMAIL_API_KEY is set but no real email provider is wired up yet (see Phase 5)."
    );
  }

  console.log(
    `[email:dev] to=${message.to} subject="${message.subject}"\n${message.text}`
  );
}
