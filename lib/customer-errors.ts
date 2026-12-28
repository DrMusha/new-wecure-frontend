/**
 * The backend answers failures with a short code, sometimes followed by the reason:
 * "conflict", "invalid input: enter your phone number". Customers should only see the reason.
 */
const codes = /^(not found|unauthorized|conflict|invalid input|forbidden|internal server error|internal error|service unavailable)\b:?\s*/i;

export const SESSION_EXPIRED = "Your sign-in has expired. Please sign in again to continue.";

export function customerError(err: unknown, fallback: string): string {
  const message = (err instanceof Error ? err.message : "").trim();
  if (/failed to fetch|networkerror|network error|load failed/i.test(message)) {
    return "We couldn't reach WeCure. Check your internet connection and try again.";
  }
  if (/too many requests|with 429/i.test(message)) return "Too many attempts. Please wait a minute and try again.";
  if (/^unauthorized$/i.test(message) || /with 401/.test(message)) return SESSION_EXPIRED;
  // Technical messages (database, provider or proxy) never help a customer.
  if (!message || /^request failed with/i.test(message) || /mongo|write exception|context deadline|dial tcp|unexpected token|<html/i.test(message)) return fallback;
  const reason = message.replace(codes, "").trim();
  if (!reason) return fallback;
  const sentence = reason.charAt(0).toUpperCase() + reason.slice(1);
  return /[.!?]$/.test(sentence) ? sentence : `${sentence}.`;
}

export function isSessionExpired(err: unknown) {
  return customerError(err, "") === SESSION_EXPIRED;
}

/** The delivery price or product prices behind the order are out of date. */
export function isPriceOutOfDate(err: unknown) {
  return err instanceof Error && /delivery quote has expired|prices have changed|no longer available/i.test(err.message);
}
