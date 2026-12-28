"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AuthMessage, FieldError } from "@/components/auth-message";
import { CheckoutSteps } from "@/components/checkout-steps";
import {
  clearCart,
  getCart,
  removeFromCart,
  saveCart,
  updateCartItem,
  type CartItem,
} from "@/lib/cart";
import {
  createOrder,
  getDeliveryDetails,
  getDeliveryInfo,
  getLoyaltySummary,
  getProduct,
  requestDeliveryQuote,
  saveDeliveryDetails,
  type DeliveryArea,
  type DeliveryQuote,
} from "@/lib/backend";
import { getAuthToken, getAuthUser } from "@/lib/session";
import { clearCheckoutResume, getCheckoutResume, resumeCheckoutStep, saveCheckoutResume } from "@/lib/checkout-resume";
import { ArrowLeft, ArrowRight, FileText, LocateFixed, Lock, MessageCircle, Minus, Phone, Plus, ShoppingBag, Store, Trash2, Truck } from "lucide-react";
import { LocationPicker, type PickedLocation } from "@/components/location-picker";
import { ProductImage } from "@/components/product-image";
import { PaymentBadges } from "@/components/payment-badges";
import { cartSubtotal, usableCredit } from "@/lib/money";
import { customerError, isPriceOutOfDate, isSessionExpired } from "@/lib/customer-errors";
import { formatPrice, site } from "@/lib/site";

type DeliveryState = {
  address: string;
  city: string;
  state: string;
  country: string;
  phoneNumber: string;
  /** Outside Lusaka only: the customer's district. `state` holds the province. */
  district: string;
  latitude?: number;
  longitude?: number;
};

/** `field` is the id of the input to fix, when there is one. */
type CheckoutError = { text: string; field?: string };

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
  district: "",
};

const OUTSIDE_LUSAKA_NOTICE = `Delivery charges for locations outside Lusaka vary between ${site.delivery.outsideLusakaRange} depending on your location. A member of the WeCure Pharmacy team will contact you shortly to confirm your delivery charges before processing your order.`;

/** Saved as the profile's address when the customer pinned the map and typed nothing. */
const PIN_ONLY_ADDRESS = "Pinned location on the map";

/** The delivery address saved to the customer's profile, in the backend's shape. */
function savedDeliveryDetails(delivery: DeliveryState, area: DeliveryArea) {
  const address = delivery.address.trim();
  if (area === "outside") {
    return {
      address: address || `${delivery.district.trim()}, ${delivery.state.trim()}`,
      city: delivery.district.trim(),
      state: delivery.state.trim(),
      country: "Zambia",
      phoneNumber: delivery.phoneNumber.trim(),
      latitude: delivery.latitude,
      longitude: delivery.longitude,
    };
  }
  return {
    address: address || PIN_ONLY_ADDRESS,
    city: "Lusaka",
    state: "Lusaka",
    country: "Zambia",
    phoneNumber: delivery.phoneNumber.trim(),
    latitude: delivery.latitude,
    longitude: delivery.longitude,
  };
}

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
  // "Are you in Lusaka?" Unanswered until the customer picks Yes or No.
  const [area, setArea] = useState<DeliveryArea | null>(null);
  // A live Lusaka quote, so the fee shows before review.
  const [feePreview, setFeePreview] = useState<DeliveryQuote | null>(null);
  const [feeLoading, setFeeLoading] = useState(false);
  const [error, setErrorState] = useState<CheckoutError | null>(null);
  const [freeDeliveryAt, setFreeDeliveryAt] = useState(0);
  const [creditBalance, setCreditBalance] = useState(0);
  const [useCredit, setUseCredit] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [mapVersion, setMapVersion] = useState(0);
  const [activeStep, setActiveStep] = useState<ActiveCheckoutStep>("bag");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  // The step this visit started on. Steps after it were pushed into browser history,
  // so the phone's Back button walks back through payment → delivery → bag.
  const baseStep = useRef(0);

  /** Shows the problem beside the main button and, when a field caused it, takes the customer to that field. */
  const setError = useCallback((text: string | null, field?: string) => {
    setErrorState(text ? { text, field } : null);
    const input = field ? document.getElementById(field) : null;
    if (!input) return;
    input.focus({ preventScroll: true });
    (input.closest("fieldset, div") ?? input).scrollIntoView({ block: "center", behavior: "smooth" });
  }, []);

  // The message about a field goes away once the customer starts fixing it.
  useEffect(() => {
    setErrorState((current) => (current?.field ? null : current));
  }, [delivery, area]);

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
      setDelivery({ ...emptyDelivery, ...checkoutResume.delivery });
      setArea(checkoutResume.area ?? null);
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
    // The notes these fill are extras, so they stay hidden when loading fails.
    getDeliveryInfo().then((info) => setFreeDeliveryAt(Number(info.freeDeliveryAt) || 0)).catch(() => undefined);
    if (token) getLoyaltySummary(token).then((summary) => setCreditBalance(Number(summary.spendableCredit) || 0)).catch(() => undefined);
  }, [token]);

  useEffect(() => {
    if (!token) return;
    getDeliveryDetails(token)
      .then((details) =>
        setDelivery((current) => ({
          address: current.address || (details.address === PIN_ONLY_ADDRESS ? "" : details.address) || "",
          city: current.city || details.city || "",
          state: current.state || details.state || "",
          country: current.country === "Zambia" ? details.country || current.country : current.country,
          phoneNumber: current.phoneNumber || details.phoneNumber || "",
          district: current.district || (details.state && details.state !== "Lusaka" ? details.city || "" : ""),
          // A location shared for an earlier order may not match this address, so it isn't reused.
          latitude: current.latitude,
          longitude: current.longitude,
        })),
      )
      .catch(() => undefined);
  }, [token]);

  const total = useMemo(
    () => cartSubtotal(cart),
    [cart],
  );
  const itemCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  function sync(next: CartItem[]) {
    setCart(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("wecure-cart-v1", JSON.stringify(next));
    }
  }

  /** Lets the customer order without the prescription, for example when it was used before. */
  function removePrescription() {
    setPrescriptionId("");
    setError(null);
    window.sessionStorage.removeItem("wecurePrescriptionId");
    const url = new URL(window.location.href);
    url.searchParams.delete("prescriptionId");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  /** The bag keeps the prices from when products were added; this brings them up to date. */
  async function refreshPrices() {
    const updated = await Promise.all(cart.map(async (item) => {
      const product = await getProduct(item.id).catch((loadError) => {
        if (loadError instanceof Error && /^not found/i.test(loadError.message)) return null;
        throw loadError;
      });
      return product && (!product.status || product.status === "published") ? { ...item, price: product.price } : null;
    }));
    const available = updated.filter((item): item is CartItem => item !== null);
    saveCart(available);
    setCart(available);
    return available.length < cart.length;
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationMessage("This browser can't share your location. Your address is enough.");
      return;
    }

    setLocationLoading(true);
    setLocationMessage(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setDelivery((current) => ({
          ...current,
          latitude: coords.latitude,
          longitude: coords.longitude,
        }));
        setQuote(null);
        setLocationMessage("Location added.");
        setLocationLoading(false);
      },
      (locationError) => {
        const errorMessage = locationError.code === locationError.PERMISSION_DENIED
          ? "Location access was not allowed. Your address is enough."
          : "We could not find your location. Your address is enough.";
        setLocationMessage(errorMessage);
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
    );
  }

  const pickOnMap = useCallback((location: PickedLocation) => {
    setDelivery((current) => ({
      ...current,
      latitude: location.latitude,
      longitude: location.longitude,
      address: current.address.trim() || !location.label ? current.address : location.label,
    }));
    setQuote(null);
    setLocationMessage("Pin added.");
  }, []);

  function removePin() {
    setDelivery((current) => ({ ...current, latitude: undefined, longitude: undefined }));
    setMapVersion((version) => version + 1);
    setQuote(null);
    setLocationMessage(null);
  }

  function chooseArea(next: DeliveryArea) {
    setArea(next);
    setQuote(null);
    setFeePreview(null);
    setError(null);
  }

  // Show the Lusaka delivery fee as soon as they answer Yes (signed-in customers only).
  useEffect(() => {
    if (!token || deliveryMethod !== "delivery" || area !== "lusaka") {
      setFeePreview(null);
      return;
    }
    let cancelled = false;
    setFeeLoading(true);
    requestDeliveryQuote(token, { method: "delivery", area: "lusaka", merchandiseSubtotal: total, currency: "ZMW" })
      .then((preview) => { if (!cancelled) setFeePreview(preview); })
      .catch(() => { if (!cancelled) setFeePreview(null); })
      .finally(() => { if (!cancelled) setFeeLoading(false); });
    return () => {
      cancelled = true;
    };
  }, [token, deliveryMethod, area, total]);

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
      area: area ?? undefined,
    });
    router.push("/auth/login?next=/bag");
  }

  async function continueToPayment() {
    if (deliveryMethod === "delivery") {
      if (!area) {
        setError("Tell us whether you're in Lusaka so we can work out delivery.", "delivery-area");
        return;
      }
      if (area === "lusaka" && !delivery.address.trim() && delivery.latitude === undefined) {
        setError("Enter your delivery address or pin it on the map so we know where to bring your order.", "delivery-address");
        return;
      }
      if (area === "outside" && (!delivery.state.trim() || !delivery.district.trim())) {
        setError(delivery.state.trim() ? "Enter your district." : "Choose your province.", delivery.state.trim() ? "delivery-district" : "delivery-province");
        return;
      }
    }
    if (!delivery.phoneNumber.trim()) {
      setError("Enter a mobile number so we can contact you about your order.", "delivery-phone");
      return;
    }
    if (!token) {
      continueAfterAuthentication();
      return;
    }
    setError(null);
    setPending(true);
    try {
      const outside = deliveryMethod === "delivery" && area === "outside";
      const nextQuote = await requestDeliveryQuote(token, {
        method: deliveryMethod,
        branchId: deliveryMethod === "pickup" ? branchId : undefined,
        area: deliveryMethod === "delivery" ? area ?? undefined : undefined,
        address: delivery.address.trim() || undefined,
        city: deliveryMethod === "delivery" ? (outside ? delivery.district.trim() : "Lusaka") : undefined,
        district: outside ? delivery.district.trim() : undefined,
        province: deliveryMethod === "delivery" ? (outside ? delivery.state.trim() : "Lusaka") : undefined,
        phoneNumber: delivery.phoneNumber.trim(),
        latitude: deliveryMethod === "delivery" && !outside ? delivery.latitude : undefined,
        longitude: deliveryMethod === "delivery" && !outside ? delivery.longitude : undefined,
        merchandiseSubtotal: total,
        currency: "ZMW",
      });
      setQuote(nextQuote);
    } catch (quoteError) {
      if (isSessionExpired(quoteError)) {
        continueAfterAuthentication();
        return;
      }
      setError(customerError(quoteError, "We couldn't work out delivery for this address. Try again or choose branch pickup."));
      return;
    } finally {
      setPending(false);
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

      if (deliveryMethod === "delivery" && area) {
        // Saving the address is a convenience for next time; it never blocks the order.
        await saveDeliveryDetails(token, savedDeliveryDetails(delivery, area)).catch(() => undefined);
      }
      if (!quote) {
        throw new Error("Confirm your delivery quote before creating an order.");
      }
      const order = await createOrder(token, {
        items: cart.map((item) => ({ productId: item.id, quantity: item.quantity })),
        prescription: prescription.trim() || undefined,
        prescriptionId: prescriptionId || undefined,
        deliveryQuoteId: quote.id,
        useCredit: credit > 0 || undefined,
      });
      clearCart();
      clearCheckoutResume();
      window.sessionStorage.removeItem("wecurePrescriptionId");
      setCart([]);
      setMessage(`Order ${order.orderNumber || order.id} created successfully.`);
      router.push(`/checkout/${order.id}`);
    } catch (err) {
      if (isSessionExpired(err)) {
        continueAfterAuthentication();
      } else if (isPriceOutOfDate(err)) {
        const removed = await refreshPrices().catch(() => false);
        // Without a quote the customer goes back to delivery, where they get the new total.
        setQuote(null);
        setError(removed
          ? "Some products are no longer available, so we took them out of your bag. Check your order and continue."
          : "Prices or delivery charges have changed. Check the new total and continue.");
      } else {
        setError(customerError(err, "We couldn't place your order. Please try again, or chat with a pharmacist for help."));
      }
    } finally {
      setPending(false);
    }
  }

  // Before review, the live Lusaka preview fills the summary so the fee shows straight away.
  const priced = quote ?? (deliveryMethod === "delivery" && area === "lusaka" ? feePreview : null);
  const serviceFee = priced?.serviceFee ?? site.delivery.serviceFee;
  const deliveryFee = priced ? Number(priced.deliveryFee || 0) : null;
  const grandTotal = priced ? Number(priced.totalAmount ?? total + serviceFee) : total + serviceFee;
  // Credit pays for products only, so it is worked out on the review step from the quote.
  const availableCredit = quote ? usableCredit(creditBalance, Number(quote.merchandiseSubtotal), Number(quote.totalAmount)) : 0;
  const credit = useCredit && activeStep === "payment" ? availableCredit : 0;
  const amountToPay = Math.round((grandTotal - credit) * 100) / 100;
  const deliveryNeedsConfirmation = deliveryMethod === "delivery" && (priced ? priced.manualQuoteRequired || priced.paymentEligible === false : area === "outside");
  // A prescription is always checked before the customer pays.
  const needsReview = Boolean(prescriptionId) || quote?.manualQuoteRequired || quote?.paymentEligible === false;
  const deliverySummary = deliveryMethod === "pickup"
    ? "Free"
    : deliveryNeedsConfirmation
      ? "Confirmed by our team"
      : deliveryFee === null
        ? "Next step"
        : deliveryFee === 0
          ? "Free"
          : formatPrice(deliveryFee);
  const deliveryAddressText = area === "outside"
    ? [delivery.address.trim(), delivery.district.trim(), delivery.state.trim()].filter(Boolean).join(", ")
    : `${delivery.address.trim() || "Pinned location"}, Lusaka`;

  if (cart.length === 0 && !pending) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-dashed border-sand-300 px-6 py-14 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-700"><ShoppingBag className="h-7 w-7" aria-hidden="true" /></span>
        <h2 className="mt-4 text-xl font-semibold text-ink-950">{prescriptionId ? "We've received your prescription" : "Your bag is empty"}</h2>
        <p className="mt-2 text-sm leading-6 text-ink-700">{message || (prescriptionId ? "A pharmacist will check it and contact you to confirm your medicines and the price. You can also add other products now." : "Find your medicines and health essentials, then come back here to check out.")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/products" className="btn-primary">{prescriptionId ? "Add products" : "Start shopping"}</Link>
          <Link href="/prescription" className="btn-secondary">{prescriptionId ? "Upload another prescription" : "Upload a prescription"}</Link>
        </div>
      </div>
    );
  }

  const fieldError = (field: string) => (error?.field === field ? <FieldError>{error.text}</FieldError> : null);
  const lusakaDelivery = deliveryMethod === "delivery" && area !== "outside";

  const primaryAction =
    activeStep === "bag" ? (
      <Button type="button" onClick={continueToDelivery} className="h-12 w-full text-base">
        {token ? "Continue to delivery" : "Checkout"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    ) : activeStep === "delivery" ? (
      <Button type="button" onClick={() => { void continueToPayment(); }} disabled={pending} className="h-12 w-full text-base">
        {pending ? "Checking delivery…" : token ? "Continue to review" : "Sign in to continue"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    ) : (
      <Button type="button" onClick={handleCheckout} disabled={pending} className="h-12 w-full text-base">
        {pending ? "Placing your order…" : needsReview ? "Send order for review" : "Place order & pay"}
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
            <p className="min-w-0 flex-1"><span className="font-semibold text-plum-700">Prescription attached.</span> A pharmacist will review it and confirm your order before it&apos;s dispensed.</p>
            <button type="button" onClick={removePrescription} className="shrink-0 font-semibold text-plum-700 underline hover:text-plum-800">Remove</button>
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
            {freeDeliveryAt > 0 && lusakaDelivery ? <div className="mt-5"><FreeDeliveryNote from={freeDeliveryAt} subtotal={total} /></div> : null}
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
                  { value: "delivery", title: "Deliver to me", text: "Anywhere in Zambia. Lusaka fees show before you pay.", icon: Truck },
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
                  <fieldset>
                    <legend className="field-label">Are you in Lusaka?</legend>
                    <div className="grid grid-cols-2 gap-3">
                      {([
                        { value: "lusaka", title: "Yes", text: "Pay online now" },
                        { value: "outside", title: "No", text: "Another town or province" },
                      ] as const).map((option) => {
                        const selected = area === option.value;
                        return (
                          <label key={option.value} className={`flex cursor-pointer flex-col rounded-2xl border-2 p-4 transition ${selected ? "border-brand-600 bg-brand-50" : "border-sand-200 hover:border-sand-300"}`}>
                            <input type="radio" id={option.value === "lusaka" ? "delivery-area" : undefined} name="delivery-area" value={option.value} checked={selected} onChange={() => chooseArea(option.value)} className="sr-only" />
                            <span className="flex items-center gap-2 font-semibold text-ink-950">
                              <span className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${selected ? "border-brand-600" : "border-sand-300"}`} aria-hidden="true">{selected ? <span className="h-2 w-2 rounded-full bg-brand-600" /> : null}</span>
                              {option.title}
                            </span>
                            <span className="mt-1 text-sm text-ink-700">{option.text}</span>
                          </label>
                        );
                      })}
                    </div>
                    {fieldError("delivery-area")}
                  </fieldset>

                  {area === "lusaka" ? (
                    <>
                      <div>
                        <label htmlFor="delivery-address" className="field-label">Delivery address</label>
                        <Input id="delivery-address" value={delivery.address} onChange={(e) => setDelivery((prev) => ({ ...prev, address: e.target.value }))} placeholder="e.g. House 12, Chelstone, blue gate near Total" autoComplete="street-address" aria-invalid={error?.field === "delivery-address"} />
                        {fieldError("delivery-address")}
                      </div>
                      <div className="rounded-2xl border border-sand-200 p-4">
                        <p className="text-sm font-semibold text-ink-950">Pin your location <span className="font-normal text-ink-700">(optional)</span></p>
                        <p className="text-xs text-ink-700">A pin helps our rider find you. You can skip this if your address is clear.</p>
                        {site.googleMapsApiKey ? (
                          <div className="mt-3">
                            {/* A new key after "Remove pin" starts the map again without one. */}
                            <LocationPicker
                              key={mapVersion}
                              apiKey={site.googleMapsApiKey}
                              value={delivery.latitude !== undefined && delivery.longitude !== undefined ? { latitude: delivery.latitude, longitude: delivery.longitude } : undefined}
                              onChange={pickOnMap}
                            />
                          </div>
                        ) : null}
                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                          <button type="button" onClick={useCurrentLocation} disabled={locationLoading} className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline">
                            <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                            {locationLoading ? "Finding you…" : "Use my current location"}
                          </button>
                          {locationMessage ? <span className="text-ink-700" role="status">{locationMessage}</span> : null}
                          {delivery.latitude !== undefined ? <button type="button" onClick={removePin} className="font-semibold text-ink-700 underline hover:text-ink-950">Remove pin</button> : null}
                        </div>
                      </div>
                      {freeDeliveryAt > 0 ? <FreeDeliveryNote from={freeDeliveryAt} subtotal={total} /> : null}
                      <DeliveryFeeNotice preview={feePreview} loading={feeLoading} signedIn={Boolean(token)} />
                    </>
                  ) : null}

                  {area === "outside" ? (
                    <>
                      <AuthMessage tone="neutral">{OUTSIDE_LUSAKA_NOTICE}</AuthMessage>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="delivery-province" className="field-label">Province</label>
                          <select id="delivery-province" value={delivery.state} onChange={(e) => setDelivery((prev) => ({ ...prev, state: e.target.value }))} required className="h-12 w-full rounded-xl border border-sand-300 bg-white px-3 text-base outline-none focus-visible:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100 sm:text-sm">
                            <option value="">Choose a province</option>
                            {site.provinces.map((province) => <option key={province} value={province}>{province}</option>)}
                          </select>
                          {fieldError("delivery-province")}
                        </div>
                        <div>
                          <label htmlFor="delivery-district" className="field-label">District</label>
                          <Input id="delivery-district" value={delivery.district} onChange={(e) => setDelivery((prev) => ({ ...prev, district: e.target.value }))} placeholder="e.g. Kitwe" autoComplete="address-level2" required aria-invalid={error?.field === "delivery-district"} />
                          {fieldError("delivery-district")}
                        </div>
                      </div>
                      <div>
                        <label htmlFor="delivery-address" className="field-label">Street, area or landmark <span className="font-normal text-ink-700">(optional)</span></label>
                        <Input id="delivery-address" value={delivery.address} onChange={(e) => setDelivery((prev) => ({ ...prev, address: e.target.value }))} placeholder="e.g. Parklands, near the Shoprite" autoComplete="street-address" aria-invalid={error?.field === "delivery-address"} />
                        {fieldError("delivery-address")}
                      </div>
                    </>
                  ) : null}
                </>
              )}
              <div>
                <label htmlFor="delivery-phone" className="field-label">Mobile number</label>
                <Input id="delivery-phone" value={delivery.phoneNumber} onChange={(e) => setDelivery((prev) => ({ ...prev, phoneNumber: e.target.value }))} placeholder="0977 000 000" inputMode="tel" autoComplete="tel" required aria-invalid={error?.field === "delivery-phone"} />
                {fieldError("delivery-phone")}
                <p className="mt-1.5 text-xs text-ink-700">Our pharmacist or rider will call this number if needed.</p>
              </div>
              <div>
                <label htmlFor="order-notes" className="field-label">Notes for the pharmacist <span className="font-normal text-ink-700">(optional)</span></label>
                <Textarea id="order-notes" value={prescription} onChange={(e) => setPrescription(e.target.value)} placeholder="Allergies, preferred brand, delivery instructions…" />
              </div>
            </div>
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
                <dd className="mt-1 text-ink-800">{deliveryMethod === "pickup" ? ({ avondale: "Avondale branch", chalala: "Chalala branch", cairo: "Cairo Road, Provident House" } as Record<string, string>)[branchId] : deliveryAddressText}</dd>
              </div>
              <div className="rounded-xl bg-sand-50 p-4">
                <dt className="flex items-center gap-2 font-semibold text-ink-950"><Phone className="h-4 w-4" aria-hidden="true" />Contact</dt>
                <dd className="mt-1 text-ink-800">{delivery.phoneNumber}{userEmail ? <span className="block text-ink-700">{userEmail}</span> : null}</dd>
              </div>
            </dl>
            {needsReview ? (
              <div className="mt-4"><AuthMessage tone="neutral">{quote?.message || "A pharmacist will confirm your order and delivery fee before you pay. We'll contact you shortly."}</AuthMessage></div>
            ) : (
              <p className="mt-4 text-sm leading-6 text-ink-700">Next, you&apos;ll choose how to pay and approve the payment. Your order is confirmed as soon as payment succeeds.</p>
            )}
            {availableCredit > 0 ? (
              <label className={`mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 text-sm transition ${useCredit ? "border-plum-600 bg-plum-50" : "border-sand-200 hover:border-sand-300"}`}>
                <input type="checkbox" checked={useCredit} onChange={(event) => setUseCredit(event.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-plum-600" />
                <span>
                  <span className="block font-semibold text-ink-950">Use {formatPrice(availableCredit)} of my rewards credit</span>
                  <span className="mt-0.5 block text-ink-700">You have {formatPrice(creditBalance)}. Credit pays for products, not delivery or the service fee.</span>
                </span>
              </label>
            ) : null}
            {message ? <div className="mt-4"><AuthMessage tone="success">{message}</AuthMessage></div> : null}
            <button type="button" onClick={() => stepBack("delivery")} className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-700 hover:text-ink-950">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Change delivery details
            </button>
          </section>
        ) : null}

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
            <div className="flex justify-between gap-3"><dt className="text-ink-700">{deliveryMethod === "pickup" ? "Collection" : "Delivery"}</dt><dd className={`text-right font-medium ${deliveryFee === null || deliveryNeedsConfirmation ? "text-ink-700" : ""}`}>{deliverySummary}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-700">Service fee</dt><dd className="font-medium">{formatPrice(serviceFee)}</dd></div>
            {credit > 0 ? <div className="flex justify-between text-emerald-700"><dt>Rewards credit</dt><dd className="font-medium">−{formatPrice(credit)}</dd></div> : null}
            <div className="flex items-baseline justify-between border-t border-sand-200 pt-3"><dt className="text-base font-semibold">Total</dt><dd className="text-xl font-semibold">{formatPrice(amountToPay)}</dd></div>
          </dl>
          {error ? <div className="mt-5"><AuthMessage tone="error" scroll={!error.field}>{error.text}</AuthMessage></div> : null}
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

/** The Lusaka delivery fee, once the backend has priced it. */
function DeliveryFeeNotice({ preview, loading, signedIn }: { preview: DeliveryQuote | null; loading: boolean; signedIn: boolean }) {
  const fee = Number(preview?.deliveryFee || 0);
  const text = preview
    ? fee === 0 ? "Free delivery" : `Delivery ${formatPrice(fee)}`
    : loading ? "Working out your delivery fee…"
      : signedIn ? "You'll see your delivery fee on the next step." : "You'll see your delivery fee after you sign in.";
  return (
    <p className="flex items-center gap-3 rounded-2xl bg-brand-50 p-4 text-sm font-semibold text-ink-950" role="status" aria-live="polite">
      <Truck className="h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
      {text}
    </p>
  );
}

/** Tells Lusaka customers about free delivery and how close they are to it. */
function FreeDeliveryNote({ from, subtotal }: { from: number; subtotal: number }) {
  const missing = Math.round((from - subtotal) * 100) / 100;
  return (
    <p className="flex items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-950">
      <Truck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
      <span>
        <span className="font-semibold">Deliveries in Lusaka are free for orders of {formatPrice(from)} or more.</span>{" "}
        {missing > 0 ? `Add ${formatPrice(missing)} more to get free delivery.` : "Your order qualifies."}
      </span>
    </p>
  );
}
