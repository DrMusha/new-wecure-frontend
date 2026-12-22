export type CheckoutResumeDraft = {
  activeStep: "delivery" | "payment";
  delivery: {
    address: string;
    city: string;
    state: string;
    country: string;
    phoneNumber: string;
    district?: string;
    latitude?: number;
    longitude?: number;
  };
  /** The customer's answer to "Are you in Lusaka?", when they gave one. */
  area?: "lusaka" | "outside";
  prescription: string;
  deliveryMethod: "delivery" | "pickup";
  branchId: string;
  savedAt: number;
};

const CHECKOUT_RESUME_KEY = "wecure:checkout-resume:v1";
const MAX_AGE_MS = 2 * 60 * 60 * 1000;

export function saveCheckoutResume(draft: Omit<CheckoutResumeDraft, "savedAt">) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(CHECKOUT_RESUME_KEY, JSON.stringify({ ...draft, savedAt: Date.now() }));
}

export function getCheckoutResume(): CheckoutResumeDraft | null {
  if (typeof window === "undefined") return null;
  const value = window.sessionStorage.getItem(CHECKOUT_RESUME_KEY);
  if (!value) return null;
  try {
    const draft = JSON.parse(value) as CheckoutResumeDraft;
    if (!isValidCheckoutResume(draft)) {
      clearCheckoutResume();
      return null;
    }
    return draft;
  } catch {
    clearCheckoutResume();
    return null;
  }
}

function isValidCheckoutResume(draft: CheckoutResumeDraft) {
  if (!draft || typeof draft !== "object" || !Number.isFinite(draft.savedAt)) return false;
  if (draft.savedAt > Date.now() || Date.now() - draft.savedAt > MAX_AGE_MS) return false;
  if (draft.activeStep !== "delivery" && draft.activeStep !== "payment") return false;
  if (draft.deliveryMethod !== "delivery" && draft.deliveryMethod !== "pickup") return false;
  if (typeof draft.branchId !== "string" || typeof draft.prescription !== "string") return false;
  if (!draft.delivery || typeof draft.delivery !== "object") return false;
  return ["address", "city", "state", "country", "phoneNumber"].every(
    (field) => typeof draft.delivery[field as keyof CheckoutResumeDraft["delivery"]] === "string",
  );
}

// Quotes are short-lived and associated with the authenticated user. A saved
// Payment step cannot be resumed safely without requesting a fresh quote.
export function resumeCheckoutStep(draft: CheckoutResumeDraft) {
  return draft.activeStep === "payment" ? "delivery" : draft.activeStep;
}

export function clearCheckoutResume() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(CHECKOUT_RESUME_KEY);
}

export function safeInternalPath(value: string | null | undefined, fallback: string) {
  return value && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : fallback;
}
