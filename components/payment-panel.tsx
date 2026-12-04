"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, LoaderCircle, Lock, RefreshCw, Smartphone, TriangleAlert } from "lucide-react";
import { formatPrice, site } from "@/lib/site";
import { AuthMessage } from "@/components/auth-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createPayment,
  getDeliveryDetails,
  getPaymentsForOrder,
  subscribeToPaymentStatus,
  queuePaymentSync,
  type DeliveryDetails,
  type Payment,
} from "@/lib/backend";
import { getAuthToken, getAuthUser } from "@/lib/session";
import { SectionMessage } from "@/components/section-message";

type PaymentPanelProps = {
  orderId: string;
  amount?: number;
  orderNumber?: string;
};

type PaymentForm = {
  currency: string;
  accountNumber: string;
  narration: string;
  referenceData: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  city: string;
  country: string;
  address: string;
  zip: string;
  email: string;
};

type NetworkBadge = {
  name: string;
  className: string;
  iconClassName: string;
};

const emptyForm = (): PaymentForm => ({
  currency: "ZMW",
  accountNumber: "",
  narration: "WeCure pharmacy payment",
  referenceData: "",
  firstName: "",
  lastName: "",
  phoneNumber: "",
  city: "",
  country: "Zambia",
  address: "",
  zip: "",
  email: "",
});

const supportedNetworks: NetworkBadge[] = [
  { name: "MTN", className: "bg-[#ffcb05] text-black", iconClassName: "" },
  { name: "Airtel", className: "bg-[#e40000] text-white", iconClassName: "" },
  { name: "Zamtel", className: "bg-[#0f9d58] text-white", iconClassName: "" },
];

type PaymentMethod = "mobile_money" | "card";

const cardPaymentsEnabled = process.env.NEXT_PUBLIC_CARD_PAYMENTS_ENABLED === "true";

export function PaymentPanel({ orderId, amount, orderNumber }: PaymentPanelProps) {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [form, setForm] = useState<PaymentForm>(emptyForm());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("mobile_money");
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const stopStatusStream = useRef<(() => void) | null>(null);
  const activePaymentID = useRef<string | null>(null);

  useEffect(() => {
    const nextToken = getAuthToken();
    setToken(nextToken);
    setForm(emptyForm());
  }, [orderId]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    Promise.all([
      getPaymentsForOrder(token, orderId).catch(() => []),
      getDeliveryDetails(token).catch(() => null),
    ])
      .then(([paymentList, delivery]) => {
        setPayments(paymentList);
        const user = getAuthUser();
        const names = splitName(user?.name || "");
        const phoneNumber = (delivery as DeliveryDetails | null)?.phoneNumber || "";
        setForm((prev) => ({
          ...prev,
          firstName: names.firstName || prev.firstName,
          lastName: names.lastName || prev.lastName,
          email: user?.email || prev.email,
          phoneNumber: phoneNumber || prev.phoneNumber,
          accountNumber: phoneNumber || prev.accountNumber,
          city: (delivery as DeliveryDetails | null)?.city || prev.city,
          country: (delivery as DeliveryDetails | null)?.country || prev.country,
          address: (delivery as DeliveryDetails | null)?.address || prev.address,
        }));
      })
      .finally(() => setLoading(false));
  }, [orderId, token]);

  const latestPayment = useMemo(() => payments[0] || null, [payments]);
  const hasStartedPayment = pending || Boolean(latestPayment && latestPayment.status !== "failed");
  const isProcessing = pending || latestPayment?.status === "initiated" || latestPayment?.status === "pending";
  const isSuccessful = latestPayment?.status === "successful";

  function trackPayment(payment: Payment) {
    if (!token || activePaymentID.current === payment.id) return;
    stopStatusStream.current?.();
    activePaymentID.current = payment.id;
    stopStatusStream.current = subscribeToPaymentStatus(
      token,
      payment.id,
      (updated) => {
        setError(null);
        setPayments((previous) => [updated, ...previous.filter((item) => item.id !== updated.id)]);
        window.dispatchEvent(new CustomEvent("wecure:payment-status", {
          detail: { orderId, payment: updated },
        }));
        if (updated.nextAction?.type === "redirect" && updated.nextAction.url) {
          redirectToCardCheckout(updated);
          return;
        }
        if (updated.status === "successful") {
          activePaymentID.current = null;
          setPending(false);
          setMessage("Payment successful. Your order is now being processed.");
          router.refresh();
        } else if (updated.status === "failed") {
          activePaymentID.current = null;
          setPending(false);
          setError(updated.failureMessage || "Payment failed. Please check your details and try again.");
        } else {
          setMessage("Payment request sent. Waiting for confirmation.");
        }
      },
      (streamError) => {
        setError(streamError.message);
      },
    );
  }

  function redirectToCardCheckout(payment: Payment) {
    if (typeof window === "undefined" || !payment.id || !payment.nextAction?.url) return;
    const redirectKey = `wecure:card-redirect:${payment.id}`;
    if (window.sessionStorage.getItem(redirectKey) === payment.nextAction.url) return;
    window.sessionStorage.setItem(redirectKey, payment.nextAction.url);
    window.sessionStorage.setItem("wecure:card-payment-id", payment.id);
    window.location.assign(payment.nextAction.url);
  }

  useEffect(() => {
    if (!latestPayment || !token) return;
    if (latestPayment.status === "initiated" || latestPayment.status === "pending") {
      trackPayment(latestPayment);
    }
    return () => {
      stopStatusStream.current?.();
      activePaymentID.current = null;
    };
  }, [latestPayment?.id, latestPayment?.status, token]);

  async function refreshPayments() {
    if (!token) return;
    setRefreshing(true);
    setError(null);
    try {
      const paymentList = await getPaymentsForOrder(token, orderId);
      setPayments(paymentList);
      const pendingPayment = paymentList.find((payment) =>
        payment.status === "initiated" || payment.status === "pending",
      );
      if (pendingPayment) {
        await queuePaymentSync(token, pendingPayment.id);
        stopStatusStream.current?.();
        activePaymentID.current = null;
        trackPayment(pendingPayment);
      }
      setMessage(pendingPayment ? "Still waiting for approval on your phone." : "Payment status is up to date.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not refresh payments.");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) {
      setError("Please sign in to initiate a payment.");
      return;
    }

    const paymentNumber = form.accountNumber.trim() || form.phoneNumber.trim();
    if (paymentMethod === "mobile_money" && !paymentNumber) {
      setError("Enter the mobile money number you want to pay with.");
      return;
    }
    if (paymentMethod === "card" && !form.phoneNumber.trim()) {
      setError("Enter a mobile number so Lipila can identify your payment.");
      return;
    }
    if (paymentMethod === "card" && !cardPaymentsEnabled) {
      setError("Card payments are not available yet.");
      return;
    }

    setPending(true);
    setError(null);
    setMessage(null);
    try {
      const payment = await createPayment(token, {
        orderId,
        channel: paymentMethod,
        currency: form.currency,
        email: form.email,
        narration: form.narration,
        referenceData: form.referenceData || orderNumber || orderId,
        customer: {
          firstName: form.firstName,
          lastName: form.lastName,
          phoneNumber: paymentMethod === "card" ? form.phoneNumber : (form.phoneNumber || paymentNumber),
          city: form.city,
          country: form.country,
          address: form.address,
          zip: form.zip,
          email: form.email,
        },
      });
      setMessage(paymentMethod === "card" ? "Preparing secure card checkout..." : `Payment ${payment.referenceId || payment.id} initiated.`);
      setPayments((prev) => [payment, ...prev.filter((item) => item.id !== payment.id)]);
      if (payment.nextAction?.type === "redirect") redirectToCardCheckout(payment);
      trackPayment(payment);
    } catch (err) {
      setPending(false);
      setError(err instanceof Error ? err.message : "We couldn't start the payment. Please check your number and try again.");
    }
  }

  if (!token) {
    return (
      <SectionMessage
        title="Sign in to pay for this order"
        description="Please sign in to start and track your payment."
        action={{ href: `/auth/login?next=/checkout/${orderId}`, label: "Sign in" }}
      />
    );
  }

  if (loading) {
    return <SectionMessage title="Loading payment details" description="Fetching your current payment status and delivery details." />;
  }

  const payLabel = `Pay ${formatPrice(amount)}`;
  const prefilled = Boolean(form.firstName && form.email);

  return (
    <section aria-labelledby="payment-heading" className="card p-4 pb-6 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="payment-heading" className="text-lg font-semibold text-ink-950">{isSuccessful ? "Payment complete" : "How would you like to pay?"}</h2>
          {!isSuccessful ? <p className="mt-1 text-sm text-ink-700">Payments are processed by Lipila. WeCure never sees your PIN or card details.</p> : null}
        </div>
        {isProcessing ? (
          <button type="button" onClick={refreshPayments} disabled={refreshing} className="btn-secondary h-9 shrink-0 px-3 text-xs">
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" /> {refreshing ? "Checking…" : "Check status"}
          </button>
        ) : null}
      </div>

      <PaymentStatusWidget payment={latestPayment} pending={pending} amount={amount} />
      {error ? <div className="mt-4"><AuthMessage tone="error">{error}</AuthMessage></div> : null}
      {message && !error && !isProcessing && !isSuccessful ? <div className="mt-4"><AuthMessage tone="success">{message}</AuthMessage></div> : null}

      {!isSuccessful ? (
        <form id="payment-form" className="mt-5 grid gap-5" onSubmit={handleSubmit}>
          {!hasStartedPayment ? (
            <fieldset className={`grid gap-3 ${cardPaymentsEnabled ? "sm:grid-cols-2" : ""}`}>
              <legend className="sr-only">Payment method</legend>
              <label className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition ${paymentMethod === "mobile_money" ? "border-brand-600 bg-brand-50" : "border-sand-200 hover:border-sand-300"}`}>
                <input type="radio" name="payment-method" className="sr-only" checked={paymentMethod === "mobile_money"} onChange={() => setPaymentMethod("mobile_money")} />
                <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block font-semibold text-ink-950">Mobile money</span>
                  <span className="block text-sm text-ink-700">Approve a prompt on your phone</span>
                  <NetworkBadges />
                </span>
              </label>
              {cardPaymentsEnabled ? (
                <label className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition ${paymentMethod === "card" ? "border-brand-600 bg-brand-50" : "border-sand-200 hover:border-sand-300"}`}>
                  <input type="radio" name="payment-method" className="sr-only" checked={paymentMethod === "card"} onChange={() => setPaymentMethod("card")} />
                  <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                  <span>
                    <span className="block font-semibold text-ink-950">Debit or credit card</span>
                    <span className="block text-sm text-ink-700">Visa or Mastercard on Lipila&apos;s secure page</span>
                  </span>
                </label>
              ) : null}
            </fieldset>
          ) : null}

          {paymentMethod === "mobile_money" ? (
            <div>
              <label htmlFor="momo-number" className="field-label">Mobile money number</label>
              <Input
                id="momo-number"
                value={form.accountNumber}
                onChange={(e) => setForm((prev) => ({ ...prev, accountNumber: e.target.value, phoneNumber: e.target.value }))}
                placeholder="0977 000 000"
                inputMode="tel"
                autoComplete="tel"
                disabled={isProcessing}
                required
                className="text-lg tracking-wide sm:text-lg"
              />
              <p className="mt-1.5 text-xs text-ink-700">MTN, Airtel or Zamtel number registered for mobile money.</p>
            </div>
          ) : (
            <div>
              <label htmlFor="card-phone" className="field-label">Mobile number</label>
              <Input id="card-phone" value={form.phoneNumber} onChange={(e) => setForm((prev) => ({ ...prev, phoneNumber: e.target.value }))} placeholder="0977 000 000" inputMode="tel" autoComplete="tel" disabled={isProcessing} required />
              <p className="mt-1.5 text-xs text-ink-700">Used only to identify this payment. You&apos;ll enter card details on Lipila&apos;s secure page.</p>
            </div>
          )}

          <details className="group rounded-xl border border-sand-200" open={!prefilled}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm">
              <span className="min-w-0">
                <span className="font-medium text-ink-950">Payer details</span>
                {prefilled ? <span className="block truncate text-ink-700">{form.firstName} {form.lastName} · {form.email}</span> : null}
              </span>
              <span className="text-xs font-semibold text-brand-700 group-open:hidden">Edit</span>
            </summary>
            <div className="grid gap-4 border-t border-sand-200 p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label htmlFor="payer-first" className="field-label">First name</label><Input id="payer-first" value={form.firstName} onChange={(e) => setForm((prev) => ({ ...prev, firstName: e.target.value }))} autoComplete="given-name" disabled={isProcessing} /></div>
                <div><label htmlFor="payer-last" className="field-label">Last name</label><Input id="payer-last" value={form.lastName} onChange={(e) => setForm((prev) => ({ ...prev, lastName: e.target.value }))} autoComplete="family-name" disabled={isProcessing} /></div>
              </div>
              <div><label htmlFor="payer-email" className="field-label">Email for your receipt</label><Input id="payer-email" value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} type="email" autoComplete="email" disabled={isProcessing} /></div>
            </div>
          </details>

          <Button type="submit" disabled={isProcessing} className="hidden h-12 text-base md:inline-flex">
            {isProcessing ? <><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Waiting for approval…</> : paymentMethod === "card" ? <>Continue to card payment <Lock className="h-4 w-4" aria-hidden="true" /></> : <>{payLabel} <Lock className="h-4 w-4" aria-hidden="true" /></>}
          </Button>
          <p className="text-center text-xs leading-5 text-ink-700">
            {paymentMethod === "card" ? "You'll be taken to Lipila to enter and approve your card details, then brought back here." : "You'll get a prompt on your phone. Enter your mobile money PIN to approve."}
          </p>
        </form>
      ) : null}

      {!isSuccessful ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand-200 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
          <div className="mx-auto flex max-w-md items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-ink-700">Total to pay</p>
              <p className="truncate text-lg font-semibold text-ink-950">{formatPrice(amount)}</p>
            </div>
            <Button type="submit" form="payment-form" disabled={isProcessing} className="h-12 shrink-0 px-6">
              {isProcessing ? "Waiting…" : paymentMethod === "card" ? "Continue" : "Pay now"}
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function NetworkBadges() {
  return (
    <span className="mt-2 flex flex-wrap gap-1.5" aria-label="Supported networks: MTN, Airtel, Zamtel">
      {supportedNetworks.map((network) => (
        <span key={network.name} className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${network.className}`}>{network.name}</span>
      ))}
    </span>
  );
}

function PaymentStatusWidget({ payment, pending, amount }: { payment: Payment | null; pending: boolean; amount?: number }) {
  const status = payment?.status || (pending ? "initiated" : "not_started");

  if (status === "successful") {
    return (
      <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-8 text-center" role="status">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white"><CheckCircle2 className="h-9 w-9" aria-hidden="true" /></span>
        <h3 className="mt-4 text-2xl font-semibold text-emerald-950">Thank you! Payment received.</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-emerald-800">Your order is confirmed and our pharmacists are preparing it. We&apos;ll keep you updated by email and phone.</p>
        {payment?.referenceId ? <p className="mt-2 text-xs text-emerald-800">Payment reference: <span className="font-semibold">{payment.referenceId}</span></p> : null}
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <a href="/orders" className="btn bg-emerald-700 text-white hover:bg-emerald-800">Track my order</a>
          <a href="/products" className="btn border border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-100">Continue shopping</a>
        </div>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="mt-5 flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-4" role="alert">
        <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
        <div className="text-sm leading-6 text-red-900">
          <p className="font-semibold">Your last payment didn&apos;t go through.</p>
          <p>Check the number and your balance, then try again below. If money left your account or it keeps failing, call us on {site.phoneDisplay} with your order number.</p>
        </div>
      </div>
    );
  }

  if (status === "initiated" || status === "pending") {
    return (
      <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5" role="status" aria-live="polite">
        <div className="flex items-start gap-4">
          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-amber-600 shadow-sm">
            <Smartphone className="h-6 w-6" aria-hidden="true" />
            <span className="absolute -right-0.5 -top-0.5 h-3 w-3 animate-ping rounded-full bg-amber-500" aria-hidden="true" />
          </span>
          <div className="text-sm leading-6 text-amber-950">
            <p className="text-base font-semibold">Check your phone to approve {amount ? formatPrice(amount) : "the payment"}</p>
            <ol className="mt-1 list-decimal pl-5 text-amber-900">
              <li>Look for the mobile money prompt on your phone.</li>
              <li>Enter your PIN to approve the payment.</li>
              <li>Keep this page open. It updates automatically.</li>
            </ol>
            {payment?.referenceId ? <p className="mt-2 text-xs">Reference: <span className="font-semibold">{payment.referenceId}</span></p> : null}
          </div>
        </div>
      </div>
    );
  }

  return null;
}

function splitName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
  };
}
