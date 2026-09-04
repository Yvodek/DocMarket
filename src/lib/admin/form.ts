// Shared shape returned by admin Server Actions so client forms can
// render success and error states consistently.

export type FieldErrors = Record<string, string>;

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string; fieldErrors?: FieldErrors };

export const actionOk = <T = undefined>(
  message?: string,
  data?: T
): ActionResult<T> => ({ ok: true, message, data });

export const actionError = (
  error: string,
  fieldErrors?: FieldErrors
): ActionResult<never> => ({ ok: false, error, fieldErrors });

/**
 * `formData.get()` returns `null` for an absent key and can return a
 * `File`; zod's `.optional()` only accepts `undefined`. This normalizes a
 * set of keys to `string | undefined` so schemas parse cleanly.
 */
export function formValue(fd: FormData, key: string): string | undefined {
  const v = fd.get(key);
  return typeof v === "string" ? v : undefined;
}

export function formObject<K extends string>(
  fd: FormData,
  keys: readonly K[]
): Record<K, string | undefined> {
  const out = {} as Record<K, string | undefined>;
  for (const k of keys) out[k] = formValue(fd, k);
  return out;
}

export function fieldErrorsFromZod(
  issues: { path: (string | number)[]; message: string }[]
): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
