"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AuthMessage } from "@/components/auth-message";
import { CheckoutSteps } from "@/components/checkout-steps";
import {
  clearCart,
  getCart,
  removeFromCart,
  updateCartItem,
  type CartItem,
} from "@/lib/cart";
import {
  createOrder,
  getDeliveryDetails,
  requestDeliveryQuote,
  saveDeliveryDetails,
  type DeliveryQuote,
} from "@/lib/backend";
import { getAuthToken, getAuthUser } from "@/lib/session";
import { clearCheckoutResume, getCheckoutResume, resumeCheckoutStep, saveCheckoutResume } from "@/lib/checkout-resume";
import { ArrowLeft, ArrowRight, Check, FileText, LocateFixed, Lock, MessageCircle, Minus, Phone, Plus, ShoppingBag, Store, Trash2, Truck } from "lucide-react";
import { ProductImage } from "@/components/product-image";
import { PaymentBadges } from "@/components/payment-badges";
import { formatPrice, site } from "@/lib/site";

type DeliveryState = {
  address: string;
  city: string;
  state: string;
  country: string;
  phoneNumber: string;
  latitude?: number;
  longitude?: number;
};

type ActiveCheckoutStep = "bag" | "delivery" | "payment";

const stepOrder: Record<ActiveCheckoutStep, number> = { bag: 0, delivery: 1, payment: 2 };

function readStepParam(): ActiveCheckoutStep {
  const value = new URLSearchParams(window.location.search).get("step");
  return value === "delivery" || value === "payment" ? value : "bag";
}

function stepUrl(step: ActiveCheckoutStep) {
  const url = new URL(window.location.href);
  if (step === "bag") url.searchParams.delete("step");
  else url.searchParams.set("step", step);
  return `${url.pathname}${url.search}${url.hash}`;
}

const emptyDelivery: DeliveryState = {
  address: "",
  city: "",
  state: "",
  country: "Zambia",
  phoneNumber: "",
};

export function BagClient() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [delivery, setDelivery] = useState<DeliveryState>(emptyDelivery);
  const [prescription, setPrescription] = useState("");
  const [prescriptionId, setPrescriptionId] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<"delivery" | "pickup">("delivery");
  const [branchId, setBranchId] = useState("avondale");
  const [quote, setQuote] = useState<DeliveryQuote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<ActiveCheckoutStep>("bag");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  // The step this visit started on. Steps after it were pushed into browser history,
  // so the phone's Back button walks back through payment → delivery → bag.
  const baseStep = useRef(0);

  const goToStep = useCallback((step: ActiveCheckoutStep, mode: "push" | "replace" = "push") => {
    setActiveStep(step);
    const url = stepUrl(step);
    if (mode === "push") window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
    window.scrollTo({ top: 0 });
  }, []);

  /** Go back to an earlier step, using browser history when this visit pushed it. */
  function stepBack(step: ActiveCheckoutStep) {
    setError(null);
    const distance = stepOrder[activeStep] - stepOrder[step];
    if (distance <= 0) return;
    if (distance <= stepOrder[activeStep] - baseStep.current) window.history.go(-distance);
    else goToStep(step, "replace");
  }

  useEffect(() => {
    setCart(getCart());
    setToken(getAuthToken());
    const checkoutResume = getCheckoutResume();
    if (checkoutResume) {
      setDelivery(checkoutResume.delivery);
      setPrescription(checkoutResume.prescription);
      setDeliveryMethod(checkoutResume.deliveryMethod);
      setBranchId(checkoutResume.branchId);
      const resumed = resumeCheckoutStep(checkoutResume);
      setActiveStep(resumed);
      baseStep.current = stepOrder[resumed];
      window.history.replaceState(null, "", stepUrl(resumed));
      if (checkoutResume.activeStep === "payment") {
        setMessage("Your delivery details were restored. Please reconfirm delivery charges before payment.");
      }
    }
    const uploadedPrescription = new URLSearchParams(window.location.search).get("prescriptionId") || window.sessionStorage.getItem("wecurePrescriptionId");
    if (uploadedPrescription) {
      setPrescriptionId(uploadedPrescription);
      // Older drafts stored the uploaded prescription id in the notes field.
      if (checkoutResume?.prescription === uploadedPrescription) setPrescription("");
    }

    // A reload on ?step=delivery keeps you on delivery; a reload on review needs a fresh quote.
    if (!checkoutResume) {
      const fromUrl = readStepParam();
      const start = fromUrl !== "bag" && getCart().length > 0 ? "delivery" : "bag";
      setActiveStep(start);
      baseStep.current = stepOrder[start];
      if (fromUrl !== start) window.history.replaceState(null, "", stepUrl(start));
    }

    setUserEmail(getAuthUser()?.email ?? null);
  }, []);

  useEffect(() => {
    function onPopState() {
      setError(null);
      const step = readStepParam();
      setActiveStep(step);
      if (stepOrder[step] < baseStep.current) baseStep.current = stepOrder[step];
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Forward-navigating to review after its quote was lost (e.g. Back then Forward much later) falls back to delivery.
  useEffect(() => {
    if (activeStep === "payment" && !quote && token) goToStep("delivery", "replace");
  }, [activeStep, quote, token, goToStep]);

  useEffect(() => {
    if (!token) return;
    getDeliveryDetails(token)
      .then((details) =>
        setDelivery((current) => ({
          address: current.address || details.address || "",
          city: current.city || details.city || "",
          state: current.state || details.state || "",
          country: current.country === "Zambia" ? details.country || current.country : current.country,
          phoneNumber: current.phoneNumber || details.phoneNumber || "",
          latitude: current.latitude ?? details.latitude,
          longitude: current.longitude ?? details.longitude,
        })),
      )
      .catch(() => undefined);
  }, [token]);

  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );
  const itemCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  function sync(next: CartItem[]) {
    setCart(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("wecure-cart-v1", JSON.stringify(next));
    }
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationMessage("Location services are not supported by this browser. Please enter your address manually.");
      return;
    }

    setLocationLoading(true);
    setLocationMessage(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const locationReference = `${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`;
        setDelivery((current) => ({
          ...current,
          address: current.address.trim() ? current.address : `GPS location: ${locationReference}`,
          latitude: coords.latitude,
          longitude: coords.longitude,
        }));
        setLocationMessage(`Location found: ${locationReference}. Add a landmark if needed.`);
        setLocationLoading(false);
      },
      (locationError) => {
        const errorMessage = locationError.code === locationError.PERMISSION_DENIED
          ? "Location access was not allowed. Please enter your address manually."
          : "We could not determine your location. Please try again or enter your address manually.";
        setLocationMessage(errorMessage);
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
    );
  }

  function continueToDelivery() {
    if (cart.length === 0) {
      setError("Your bag is empty. Add a product before continuing to delivery.");
      return;
    }
    setError(null);
    goToStep("delivery");
  }

  function continueAfterAuthentication() {
    saveCheckoutResume({
      activeStep: activeStep === "bag" ? "delivery" : activeStep,
      delivery,
      prescription,
      deliveryMethod,
      branchId,
    });
    router.push("/auth/login?next=/bag");
  }

  async function continueToPayment() {
    if (!delivery.phoneNumber.trim()) {
      setError("Enter a mobile number so we can contact you about your order.");
      return;
    }
    if (deliveryMethod === "delivery" && (!delivery.address.trim() || !delivery.city.trim() || !delivery.state.trim() || !delivery.country.trim())) {
      setError("Complete your delivery address, city and province before continuing.");
      return;
    }
    if (!token) {
      continueAfterAuthentication();
      return;
    }
    if (deliveryMethod === "delivery" && (delivery.latitude === undefined || delivery.longitude === undefined)) {
      setError("Tap “Use my current location” so we can confirm your delivery area and fee.");
      return;
    }
    try {
      const nextQuote = await requestDeliveryQuote(token, {
        method: deliveryMethod,
        branchId: deliveryMethod === "pickup" ? branchId : undefined,
        address: delivery.address,
        city: delivery.city,
        latitude: delivery.latitude,
        longitude: delivery.longitude,
        merchandiseSubtotal: Math.round(total),
        currency: "ZMW",
      });
      setQuote(nextQuote);
    } catch (quoteError) {
      setError(quoteError instanceof Error ? quoteError.message : "We couldn't calculate delivery for this address. Try again or choose branch pickup.");
      return;
    }
    setError(null);
    goToStep("payment");
  }

  async function handleCheckout() {
    setPending(true);
    setError(null);
    setMessage(null);

    try {
      if (cart.length === 0) {
        throw new Error("Your bag is empty. Add a product before continuing to checkout.");
      }
      if (!token) {
        continueAfterAuthentication();
        return;
      }

      if (deliveryMethod === "delivery" || delivery.address.trim()) {
        await saveDeliveryDetails(token, delivery);
      }
      if (!quote) {
        throw new Error("Confirm your delivery quote before creating an order.");
      }
      const order = await createOrder(token, {
        items: cart.map((item) => ({ productId: item.id, quantity: item.quantity })),
        prescription: prescription.trim() || undefined,
        prescriptionId: prescriptionId || undefined,
        deliveryQuoteId: quote.id,
      });
      clearCart();
      clearCheckoutResume();
      window.sessionStorage.removeItem("wecurePrescriptionId");
      setCart([]);
      setMessage(`Order ${order.orderNumber || order.id} created successfully.`);
      router.push(`/checkout/${order.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't place your order. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const deliveryFee = quote ? Number(quote.deliveryFee || 0) : null;
  const grandTotal = quote ? Number(quote.totalAmount ?? total) : total;

  if (cart.length === 0 && !pending) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-dashed border-sand-300 px-6 py-14 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-700"><ShoppingBag className="h-7 w-7" aria-hidden="true" /></span>
        <h2 className="mt-4 text-xl font-semibold text-ink-950">Your bag is empty</h2>
        <p className="mt-2 text-sm leading-6 text-ink-700">{message || "Find your medicines and health essentials, then come back here to check out."}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/products" className="btn-primary">Start shopping</Link>
          <Link href="/prescription" className="btn-secondary">Upload a prescription</Link>
        </div>
      </div>
    );
  }

  const primaryAction =
    activeStep === "bag" ? (
      <Button type="button" onClick={continueToDelivery} className="h-12 w-full text-base">
        {token ? "Continue to delivery" : "Checkout"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    ) : activeStep === "delivery" ? (
      <Button type="button" onClick={() => { void continueToPayment(); }} className="h-12 w-full text-base">
        {token ? "Continue to review" : "Sign in to continue"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    ) : (
      <Button type="button" onClick={handleCheckout} disabled={pending} className="h-12 w-full text-base">
        {pending ? "Placing your order…" : quote?.paymentEligible === false ? "Send order for review" : "Place order & pay"}
        {!pending ? <Lock className="h-4 w-4" aria-hidden="true" /> : null}
      </Button>
    );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
      <div className="min-w-0 space-y-5">
        <CheckoutSteps current={activeStep} onStepClick={(step) => { if (step === "bag" || step === "delivery") stepBack(step); }} />

        {prescriptionId ? (
          <div className="flex items-start gap-3 rounded-2xl border border-plum-200 bg-plum-50 p-4 text-sm text-ink-900">
            <FileText className="mt-0.5 h-5 w-5 shrink-0 text-plum-600" aria-hidden="true" />
            <p><span className="font-semibold text-plum-700">Prescription attached.</span> A pharmacist will review it and confirm your order before it&apos;s dispensed.</p>
          </div>
        ) : null}

        {activeStep === "bag" ? (
          <section aria-labelledby="bag-heading" className="card p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 id="bag-heading" className="text-lg font-semibold text-ink-950">Items in your bag <span className="font-normal text-ink-700">({itemCount})</span></h2>
              <button type="button" onClick={() => { sync([]); clearCheckoutResume(); }} className="text-sm font-medium text-ink-700 hover:text-red-700">Remove all</button>
            </div>
            <ul className="mt-4 divide-y divide-sand-200">
              {cart.map((item) => (
                <li key={item.id} className="flex gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4">
                  <Link href={`/products/${item.id}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-sand-200 bg-sand-50 sm:h-24 sm:w-24" aria-label={`View ${item.name}`}>
                    <ProductImage src={item.images?.[0]} alt="" fill sizes="96px" className="object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link href={`/products/${item.id}`} className="line-clamp-2 text-sm font-medium text-ink-950 hover:text-brand-700 sm:text-base">{item.name}</Link>
                        <p className="mt-0.5 text-xs text-ink-700 sm:text-sm">{formatPrice(item.price)} each{item.packSize ? ` · ${item.packSize}` : ""}</p>
                      </div>
                      <p className="shrink-0 text-sm font-semibold text-ink-950 sm:text-base">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                      <div className="inline-flex items-center rounded-full border border-sand-300" aria-label={`Quantity for ${item.name}`}>
                        <button type="button" onClick={() => sync(updateCartItem(item.id, item.quantity - 1))} aria-label={item.quantity === 1 ? `Remove ${item.name}` : `Remove one ${item.name}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-900 hover:bg-sand-100">
                          {item.quantity === 1 ? <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> : <Minus className="h-3.5 w-3.5" aria-hidden="true" />}
                        </button>
                        <span className="min-w-7 text-center text-sm font-semibold tabular-nums" aria-live="polite">{item.quantity}</span>
                        <button type="button" onClick={() => sync(updateCartItem(item.id, item.quantity + 1))} aria-label={`Add one ${item.name}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-900 hover:bg-sand-100">
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <button type="button" onClick={() => sync(removeFromCart(item.id))} className="inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-xs font-medium text-ink-700 hover:bg-red-50 hover:text-red-700">
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {!prescriptionId ? (
              <p className="mt-5 rounded-xl bg-sand-50 px-4 py-3 text-sm text-ink-800">
                Ordering prescription medicine? <Link href="/prescription" className="font-semibold text-brand-700 underline">Upload your prescription</Link> so a pharmacist can approve it.
              </p>
            ) : null}
          </section>
        ) : null}

        {activeStep === "delivery" ? (
          <section aria-labelledby="delivery-heading" className="card p-4 sm:p-6">
            <h2 id="delivery-heading" className="text-lg font-semibold text-ink-950">How would you like to get your order?</h2>
            {userEmail ? <p className="mt-1 text-sm text-ink-700">Signed in as {userEmail}</p> : <p className="mt-1 text-sm text-ink-700">You&apos;ll sign in or create an account before paying, so your order is saved.</p>}

            <fieldset className="mt-5">
              <legend className="sr-only">Delivery method</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {([
                  { value: "delivery", title: "Deliver to me", text: "Anywhere in Zambia. Fee confirmed before you pay.", icon: Truck },
                  { value: "pickup", title: "Collect from a branch", text: "Free. We'll message you when it's ready.", icon: Store },
                ] as const).map((option) => {
                  const Icon = option.icon;
                  const selected = deliveryMethod === option.value;
                  return (
                    <label key={option.value} className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition ${selected ? "border-brand-600 bg-brand-50" : "border-sand-200 hover:border-sand-300"}`}>
                      <input type="radio" name="delivery-method" value={option.value} checked={selected} onChange={() => { setDeliveryMethod(option.value); setQuote(null); }} className="sr-only" />
                      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${selected ? "text-brand-700" : "text-ink-700"}`} aria-hidden="true" />
                      <span>
                        <span className="block font-semibold text-ink-950">{option.title}</span>
                        <span className="mt-0.5 block text-sm text-ink-700">{option.text}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-6 grid gap-4">
              {deliveryMethod === "pickup" ? (
                <div>
                  <label htmlFor="pickup-branch" className="field-label">Collection branch</label>
                  <select id="pickup-branch" value={branchId} onChange={(event) => { setBranchId(event.target.value); setQuote(null); }} className="h-12 w-full rounded-xl border border-sand-300 bg-white px-3 text-base outline-none focus-visible:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100 sm:text-sm">
                    <option value="avondale">Avondale · Great East &amp; Acacia Roads</option>
                    <option value="chalala">Chalala · Joe Chibangu Road</option>
                    <option value="cairo">Cairo Road · Provident House</option>
                  </select>
                </div>
              ) : (
                <>
                  <div className="rounded-2xl border border-sand-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-ink-950">Confirm your location</p>
                        <p className="text-xs text-ink-700">We use it to work out your delivery fee and find you quickly.</p>
                      </div>
                      <button type="button" onClick={useCurrentLocation} disabled={locationLoading} className={`btn h-10 px-4 ${delivery.latitude !== undefined ? "border border-emerald-200 bg-emerald-50 text-emerald-800" : "bg-brand-600 text-white hover:bg-brand-700"}`}>
                        {delivery.latitude !== undefined ? <Check className="h-4 w-4" aria-hidden="true" /> : <LocateFixed className="h-4 w-4" aria-hidden="true" />}
                        {locationLoading ? "Finding you…" : delivery.latitude !== undefined ? "Location confirmed" : "Use my current location"}
                      </button>
                    </div>
                    {locationMessage ? <p className="mt-2 text-xs leading-5 text-ink-700" role="status">{locationMessage}</p> : null}
                  </div>
                  <div>
                    <label htmlFor="delivery-address" className="field-label">Street address or landmark</label>
                    <Input id="delivery-address" value={delivery.address} onChange={(e) => setDelivery((prev) => ({ ...prev, address: e.target.value }))} placeholder="e.g. Plot 12, Great East Road, near Arcades" autoComplete="street-address" required />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="delivery-city" className="field-label">City or town</label>
                      <Input id="delivery-city" value={delivery.city} onChange={(e) => setDelivery((prev) => ({ ...prev, city: e.target.value }))} placeholder="Lusaka" autoComplete="address-level2" required />
                    </div>
                    <div>
                      <label htmlFor="delivery-province" className="field-label">Province</label>
                      <Input id="delivery-province" value={delivery.state} onChange={(e) => setDelivery((prev) => ({ ...prev, state: e.target.value }))} placeholder="Lusaka" autoComplete="address-level1" required />
                    </div>
                  </div>
                </>
              )}
              <div>
                <label htmlFor="delivery-phone" className="field-label">Mobile number</label>
                <Input id="delivery-phone" value={delivery.phoneNumber} onChange={(e) => setDelivery((prev) => ({ ...prev, phoneNumber: e.target.value }))} placeholder="0977 000 000" inputMode="tel" autoComplete="tel" required />
                <p className="mt-1.5 text-xs text-ink-700">Our pharmacist or rider will call this number if needed.</p>
              </div>
              <div>
                <label htmlFor="order-notes" className="field-label">Notes for the pharmacist <span className="font-normal text-ink-700">(optional)</span></label>
                <Textarea id="order-notes" value={prescription} onChange={(e) => setPrescription(e.target.value)} placeholder="Allergies, preferred brand, delivery instructions…" />
              </div>
            </div>
            {error ? <div className="mt-4"><AuthMessage tone="error">{error}</AuthMessage></div> : null}
            <button type="button" onClick={() => stepBack("bag")} className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-700 hover:text-ink-950">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to bag
            </button>
          </section>
        ) : null}

        {activeStep === "payment" ? (
          <section aria-labelledby="review-heading" className="card p-4 sm:p-6">
            <h2 id="review-heading" className="text-lg font-semibold text-ink-950">Review and place your order</h2>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-sand-50 p-4">
                <dt className="flex items-center gap-2 font-semibold text-ink-950">{deliveryMethod === "pickup" ? <Store className="h-4 w-4" aria-hidden="true" /> : <Truck className="h-4 w-4" aria-hidden="true" />}{deliveryMethod === "pickup" ? "Branch collection" : "Delivery to"}</dt>
                <dd className="mt-1 text-ink-800">{deliveryMethod === "pickup" ? ({ avondale: "Avondale branch", chalala: "Chalala branch", cairo: "Cairo Road, Provident House" } as Record<string, string>)[branchId] : [delivery.address, delivery.city].filter(Boolean).join(", ")}</dd>
              </div>
              <div className="rounded-xl bg-sand-50 p-4">
                <dt className="flex items-center gap-2 font-semibold text-ink-950"><Phone className="h-4 w-4" aria-hidden="true" />Contact</dt>
                <dd className="mt-1 text-ink-800">{delivery.phoneNumber}{userEmail ? <span className="block text-ink-700">{userEmail}</span> : null}</dd>
              </div>
            </dl>
            {quote?.manualQuoteRequired || quote?.paymentEligible === false ? (
              <div className="mt-4"><AuthMessage tone="neutral">{quote?.message || "A pharmacist will confirm your order and delivery fee before you pay. We'll contact you shortly."}</AuthMessage></div>
            ) : (
              <p className="mt-4 text-sm leading-6 text-ink-700">Next, you&apos;ll choose how to pay and approve the payment. Your order is confirmed as soon as payment succeeds.</p>
            )}
            {error ? <div className="mt-4"><AuthMessage tone="error">{error}</AuthMessage></div> : null}
            {message ? <div className="mt-4"><AuthMessage tone="success">{message}</AuthMessage></div> : null}
            <button type="button" onClick={() => stepBack("delivery")} className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-700 hover:text-ink-950">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Change delivery details
            </button>
          </section>
        ) : null}

        {activeStep === "bag" && error ? <AuthMessage tone="error">{error}</AuthMessage> : null}
      </div>

      <aside aria-label="Order summary" className="lg:sticky lg:top-36">
        <div className="card p-5">
          <h2 className="text-base font-semibold text-ink-950">Order summary</h2>
          {activeStep !== "bag" ? (
            <ul className="mt-4 space-y-3 border-b border-sand-200 pb-4">
              {cart.map((item) => (
                <li key={item.id} className="flex items-center gap-3 text-sm">
                  <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-sand-200 bg-sand-50">
                    <ProductImage src={item.images?.[0]} alt="" fill sizes="40px" className="object-cover" />
                    <span className="absolute -right-0 -top-0 rounded-bl-md bg-ink-950 px-1 text-[10px] font-semibold text-white">{item.quantity}</span>
                  </span>
                  <span className="min-w-0 flex-1 truncate text-ink-900">{item.name}</span>
                  <span className="shrink-0 font-medium">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-ink-700">Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})</dt><dd className="font-medium">{formatPrice(total)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-700">{deliveryMethod === "pickup" ? "Collection" : "Delivery"}</dt><dd className="font-medium">{deliveryFee === null ? <span className="text-ink-700">{deliveryMethod === "pickup" ? "Free" : "Next step"}</span> : deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}</dd></div>
            <div className="flex items-baseline justify-between border-t border-sand-200 pt-3"><dt className="text-base font-semibold">Total</dt><dd className="text-xl font-semibold">{formatPrice(grandTotal)}</dd></div>
          </dl>
          <div className="mt-5">{primaryAction}</div>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-700"><Lock className="h-3.5 w-3.5" aria-hidden="true" /> Secure checkout. You approve every payment.</p>
          <PaymentBadges size="xs" className="mt-3 justify-center" />
        </div>
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-sand-50 p-4 text-sm">
          <MessageCircle className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
          <p className="text-ink-800">Questions? <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink-950 underline">Chat with a pharmacist</a> or call <a href={`tel:${site.phone}`} className="font-semibold text-ink-950">{site.phoneDisplay}</a>.</p>
        </div>
      </aside>
    </div>
  );
}
