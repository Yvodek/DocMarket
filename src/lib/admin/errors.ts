import { AuthError } from "@/lib/auth/current-admin";

// Turns any thrown error into a sentence a non-technical admin can act on
// (spec section 43). The real error is always logged for developers.
export function toUserMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (err instanceof AuthError) return err.message;

  const code = (err as { code?: string })?.code;
  if (code === "P2002") return "That value is already in use. Please choose another.";
  if (code === "P2025") return "That item could not be found. It may have been deleted.";
  if (code === "P2003") return "That change conflicts with existing records.";

  if (err instanceof Error && err.message.startsWith("USER:")) {
    return err.message.slice("USER:".length).trim();
  }

  console.error("[admin] unexpected error:", err);
  return fallback;
}

// Throw this when you want the message shown verbatim to the admin.
export class UserFacingError extends Error {
  constructor(message: string) {
    super(`USER: ${message}`);
    this.name = "UserFacingError";
  }
}
