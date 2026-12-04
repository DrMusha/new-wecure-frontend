/**
 * The Go backend answers auth failures with short codes ("not found", "unauthorized", "conflict",
 * "invalid input", "too many requests"). These helpers turn them into something a customer understands.
 */
export type AuthErrorKind = "not_found" | "unauthorized" | "conflict" | "invalid" | "rate_limited" | "network" | "other";

export function authErrorKind(err: unknown): AuthErrorKind {
  const message = (err instanceof Error ? err.message : "").trim().toLowerCase();
  if (/failed to fetch|network|load failed/.test(message)) return "network";
  if (message === "not found" || /status 404|with 404/.test(message)) return "not_found";
  if (message === "unauthorized" || /with 401/.test(message)) return "unauthorized";
  if (message === "conflict" || /already exists|with 409/.test(message)) return "conflict";
  if (message === "invalid input" || /with 400/.test(message)) return "invalid";
  if (/too many requests|with 429/.test(message)) return "rate_limited";
  return "other";
}

const shortCodes = /^(not found|unauthorized|conflict|invalid input|forbidden|internal server error|internal error|service unavailable|request failed with \d+)$/i;

/** A readable message for anything not handled specifically by the form. */
export function friendlyAuthError(err: unknown, fallback: string) {
  const kind = authErrorKind(err);
  if (kind === "network") return "We couldn't reach WeCure. Check your internet connection and try again.";
  if (kind === "rate_limited") return "Too many attempts. Please wait a minute and try again.";
  const message = err instanceof Error ? err.message.trim() : "";
  if (!message || shortCodes.test(message)) return fallback;
  return message;
}

/** Builds an auth URL that keeps the page to return to and a known email between sign in, sign up and reset. */
export function authHref(path: string, params: { next?: string | null; email?: string | null; [key: string]: string | null | undefined }) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}
