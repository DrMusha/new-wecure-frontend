/** Helpers for the payment step: mobile money network detection and plain-language failures. */

export type MobileNetwork = "MTN" | "Airtel" | "Zamtel";

/** Turns +260 97 123 4567, 260971234567 or 0971234567 into 0971234567. */
export function localMobileNumber(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("260")) digits = `0${digits.slice(3)}`;
  else if (digits.length === 9) digits = `0${digits}`;
  return digits;
}

/** 0977544123 -> "097 754 4123" for display. Anything else is returned as typed. */
export function formatMobileNumber(value: string): string {
  const digits = localMobileNumber(value);
  return digits.length === 10 ? `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}` : value;
}

/**
 * Zambian mobile money networks by prefix. Returns null until enough digits are typed,
 * and "unknown" for a full number that doesn't belong to MTN, Airtel or Zamtel.
 */
export function detectNetwork(value: string): MobileNetwork | "unknown" | null {
  const digits = localMobileNumber(value);
  if (digits.length < 3) return null;
  const prefix = digits.slice(0, 3);
  if (prefix === "096" || prefix === "076") return "MTN";
  if (prefix === "097" || prefix === "077" || prefix === "057") return "Airtel";
  if (prefix === "095" || prefix === "075") return "Zamtel";
  return digits.length >= 10 ? "unknown" : null;
}

export function isCompleteMobileNumber(value: string): boolean {
  const network = detectNetwork(value);
  return localMobileNumber(value).length === 10 && network !== null && network !== "unknown";
}

/**
 * Provider messages are written for developers ("ZynlePay needs the customer's last_name").
 * Customers get a short reason and what to do next instead.
 */
export function friendlyPaymentFailure(message: string | undefined, channel: string | undefined): string {
  const text = (message || "").toLowerCase();
  const card = channel === "card";
  if (/insufficient|balance|funds/.test(text)) {
    return card ? "Your card doesn't have enough funds for this payment." : "There isn't enough money in your mobile money account. Top up, then try again.";
  }
  if (/timeout|timed out|expired|no response/.test(text)) {
    return "We didn't get an approval in time. The prompt may have expired on your phone.";
  }
  if (/cancel|rejected by user|declined by user/.test(text)) {
    return "The payment was cancelled before it was approved.";
  }
  if (/pin|wrong|incorrect|invalid otp/.test(text)) {
    return "The PIN or code entered wasn't accepted.";
  }
  if (card && /declin|not allowed|restricted|3d|authenticat|do not honou?r/.test(text)) {
    return "Your bank declined the card. Many cards need online payments switched on in your banking app.";
  }
  if (card) return "Your card payment wasn't completed. Many cards need online payments switched on in your banking app.";
  return "The payment wasn't approved. Check the number and your balance, then try again.";
}
