"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CheckCircle2, CreditCard, LoaderCircle, Lock, RefreshCw, Smartphone, Truck, XCircle } from "lucide-react";
import { customerError } from "@/lib/customer-errors";
import { formatPrice, site } from "@/lib/site";
import { detectNetwork, formatMobileNumber, friendlyPaymentFailure, isCompleteMobileNumber } from "@/lib/payment-ui";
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
  /** Shows the Lusaka delivery promise after payment. */
  lusakaDelivery?: boolean;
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

export function PaymentPanel({ orderId, amount, orderNumber, lusakaDelivery }: PaymentPanelProps) {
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
  const [showPayer, setShowPayer] = useState(false);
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
        // After a failed attempt, start from the method that was used so "switch method" offers the other one.
        const last = paymentList[0];
        if (last?.status === "failed" && (last.channel === "card" ? cardPaymentsEnabled : last.channel === "mobile_money")) {
          setPaymentMethod(last.channel as PaymentMethod);
        }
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
  const prefilled = Boolean(form.firstName && form.email);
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
          // The failure card explains the reason in plain words.
          setError(null);
        } else {
          setMessage("Payment request sent. Waiting for confirmation.");
        }
      },
      (streamError) => {
        setError(customerError(streamError, "We couldn't check your payment. Please try again."));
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
      setError(customerError(err, "We couldn't check your payment. Please try again."));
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
    if (paymentMethod === "mobile_money" && !isCompleteMobileNumber(paymentNumber)) {
      setError("Enter a 10-digit MTN, Airtel or Zamtel number, for example 0977 000 000.");
      return;
    }
    if (paymentMethod === "card" && !isCompleteMobileNumber(form.phoneNumber)) {
      setError("Enter your mobile number so Lipila can identify your payment.");
      return;
    }
    if (!form.email.trim()) {
      setShowPayer(true);
      setError("Add an email address for your receipt.");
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
      setError(customerError(err, "We couldn't start the payment. Please check your number and try again."));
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

  const total = formatPrice(amount);
  const activeChannel = isProcessing ? (latestPayment?.channel || paymentMethod) : paymentMethod;
  const network = detectNetwork(form.accountNumber);
  const cardNeedsPhone = !isCompleteMobileNumber(form.phoneNumber);
  const lastFailed = latestPayment?.status === "failed" && !pending;
  const otherMethod: PaymentMethod = paymentMethod === "card" ? "mobile_money" : "card";

  if (isSuccessful) {
    return <PaymentSuccess orderId={orderId} orderNumber={orderNumber} payment={latestPayment} amount={amount} lusakaDelivery={lusakaDelivery} />;
  }

  if (isProcessing) {
    return activeChannel === "card" ? (
      <CardHandover payment={latestPayment} amount={amount} error={error} onBack={refreshPayments} refreshing={refreshing} />
    ) : (
      <MobileMoneyWaiting
        key={latestPayment?.id || "pending"}
        payment={latestPayment}
        amount={amount}
        number={latestPayment?.accountNumber || form.accountNumber}
        error={error}
        refreshing={refreshing}
        onRefresh={refreshPayments}
      />
    );
  }

  return (
    <section aria-labelledby="payment-heading" className="card p-4 pb-6 sm:p-6">
      {lastFailed ? (
        <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4" role="alert">
          <div className="flex gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700"><XCircle className="h-5 w-5" aria-hidden="true" /></span>
            <div className="min-w-0 text-sm leading-6 text-red-900">
              <p className="text-base font-semibold">Payment didn&apos;t go through</p>
              <p>{friendlyPaymentFailure(latestPayment?.failureMessage, latestPayment?.channel)} No money was taken, and your order is still saved.</p>
            </div>
          </div>
          {cardPaymentsEnabled ? (
            <button type="button" onClick={() => { setPaymentMethod(otherMethod); setError(null); }} className="btn-secondary mt-3 h-10 w-full px-4 text-sm sm:w-auto">
              {otherMethod === "card" ? "Pay by card instead" : "Pay with mobile money instead"}
            </button>
          ) : null}
        </div>
      ) : null}

      <h2 id="payment-heading" className="text-lg font-semibold text-ink-950">{lastFailed ? "Try again" : "How would you like to pay?"}</h2>
      <p className="mt-1 text-sm text-ink-700">Your order is saved. Pay now and our pharmacists start preparing it.</p>

      <form id="payment-form" className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5" onSubmit={handleSubmit} noValidate>
        <fieldset className={`grid min-w-0 gap-3 ${cardPaymentsEnabled ? "sm:grid-cols-2" : ""}`}>
          <legend className="sr-only">Payment method</legend>
          <MethodOption
            checked={paymentMethod === "mobile_money"}
            onSelect={() => setPaymentMethod("mobile_money")}
            icon={<Smartphone className="h-5 w-5" aria-hidden="true" />}
            title="Mobile money"
            text="Approve a prompt on your phone"
            badges={supportedNetworks}
          />
          {cardPaymentsEnabled ? (
            <MethodOption
              checked={paymentMethod === "card"}
              onSelect={() => setPaymentMethod("card")}
              icon={<CreditCard className="h-5 w-5" aria-hidden="true" />}
              title="Debit or credit card"
              text="Enter your card on Lipila's secure page"
              badges={cardBrands}
            />
          ) : null}
        </fieldset>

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
              aria-describedby="momo-network"
              required
              className="text-lg tracking-wide sm:text-lg"
            />
            <p id="momo-network" className="mt-1.5 text-xs font-medium" aria-live="polite">
              {network === "unknown" ? (
                <span className="text-red-700">This doesn&apos;t look like an MTN, Airtel or Zamtel number.</span>
              ) : network ? (
                <span className="inline-flex items-center gap-1 text-emerald-700"><Check className="h-3.5 w-3.5" aria-hidden="true" /> {network} Mobile Money</span>
              ) : (
                <span className="font-normal text-ink-700">MTN, Airtel or Zamtel number registered for mobile money.</span>
              )}
            </p>
          </div>
        ) : (
          <div className="rounded-xl bg-sand-50 p-4 text-sm leading-6 text-ink-800">
            <p>You&apos;ll enter your card details on Lipila&apos;s secure page, approve with your bank, then come straight back here. WeCure never sees your card number.</p>
            {cardNeedsPhone ? (
              <div className="mt-3">
                <label htmlFor="card-phone" className="field-label">Your mobile number</label>
                <Input id="card-phone" value={form.phoneNumber} onChange={(e) => setForm((prev) => ({ ...prev, phoneNumber: e.target.value }))} placeholder="0977 000 000" inputMode="tel" autoComplete="tel" required />
                <p className="mt-1.5 text-xs text-ink-700">Lipila needs it to identify the payment.</p>
              </div>
            ) : null}
          </div>
        )}

        <div className="rounded-xl bg-sand-50 text-sm">
          {showPayer ? (
            <div className="grid gap-4 p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label htmlFor="payer-first" className="field-label">First name</label><Input id="payer-first" value={form.firstName} onChange={(e) => setForm((prev) => ({ ...prev, firstName: e.target.value }))} autoComplete="given-name" /></div>
                <div><label htmlFor="payer-last" className="field-label">Last name</label><Input id="payer-last" value={form.lastName} onChange={(e) => setForm((prev) => ({ ...prev, lastName: e.target.value }))} autoComplete="family-name" /></div>
              </div>
              <div><label htmlFor="payer-email" className="field-label">Email for your receipt</label><Input id="payer-email" value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} type="email" autoComplete="email" /></div>
              {prefilled ? <button type="button" onClick={() => setShowPayer(false)} className="justify-self-start text-sm font-semibold text-brand-700">Done</button> : null}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="min-w-0 truncate text-ink-800">Receipt to <span className="font-semibold text-ink-950">{[form.firstName, form.lastName].filter(Boolean).join(" ")}</span> · {form.email}</span>
              <button type="button" onClick={() => setShowPayer(true)} className="shrink-0 text-sm font-semibold text-brand-700">Edit</button>
            </div>
          )}
        </div>

        {error ? <AuthMessage tone="error">{error}</AuthMessage> : null}

        <div className="hidden md:block">
          <Button type="submit" className="h-12 w-full text-base"><Lock className="h-4 w-4" aria-hidden="true" /> Pay {total}</Button>
          <p className="mt-2 text-center text-xs text-ink-700">Secured by Lipila · You approve every payment yourself</p>
        </div>
      </form>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand-200 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
        <div className="mx-auto max-w-md">
          <Button type="submit" form="payment-form" className="h-12 w-full text-base"><Lock className="h-4 w-4" aria-hidden="true" /> Pay {total}</Button>
          <p className="mt-1.5 text-center text-[11px] text-ink-700">Secured by Lipila · You approve every payment</p>
        </div>
      </div>
    </section>
  );
}

const cardBrands: NetworkBadge[] = [
  { name: "Visa", className: "bg-[#1a1f71] text-white", iconClassName: "" },
  { name: "Mastercard", className: "bg-[#eb001b] text-white", iconClassName: "" },
  { name: "Amex", className: "bg-[#2e77bc] text-white", iconClassName: "" },
];

function MethodOption({ checked, onSelect, icon, title, text, badges }: { checked: boolean; onSelect: () => void; icon: React.ReactNode; title: string; text: string; badges: NetworkBadge[] }) {
  return (
    <label className={`flex min-w-0 cursor-pointer gap-3 rounded-2xl border-2 p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 ${checked ? "border-brand-600 bg-brand-50" : "border-sand-200 hover:border-sand-300"}`}>
      <input type="radio" name="payment-method" className="sr-only" checked={checked} onChange={onSelect} />
      <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${checked ? "border-[6px] border-brand-600" : "border-sand-300"}`} aria-hidden="true" />
      <span className="min-w-0">
        <span className="flex items-center gap-2 font-semibold text-ink-950"><span className="text-brand-700">{icon}</span>{title}</span>
        <span className="block text-sm text-ink-700">{text}</span>
        <span className="mt-2 flex flex-wrap gap-1.5" aria-label={`Accepted: ${badges.map((badge) => badge.name).join(", ")}`}>
          {badges.map((badge) => <span key={badge.name} className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${badge.className}`}>{badge.name}</span>)}
        </span>
      </span>
    </label>
  );
}

const PROMPT_SECONDS = 120;

function MobileMoneyWaiting({ payment, amount, number, error, refreshing, onRefresh }: { payment: Payment | null; amount?: number; number: string; error: string | null; refreshing: boolean; onRefresh: () => void }) {
  const [secondsLeft, setSecondsLeft] = useState(PROMPT_SECONDS);
  useEffect(() => {
    const timer = window.setInterval(() => setSecondsLeft((value) => Math.max(value - 1, 0)), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const network = detectNetwork(number);
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return (
    <section className="card p-5 text-center sm:p-8" role="status" aria-live="polite">
      <span className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-brand-700">
        <Smartphone className="h-9 w-9" aria-hidden="true" />
        <span className="absolute inset-0 animate-ping rounded-full border-2 border-brand-300 motion-reduce:animate-none" aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-2xl font-semibold text-ink-950">Check your phone</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-ink-700">
        We sent {network && network !== "unknown" ? `an ${network === "MTN" ? "MTN MoMo" : `${network} Money`}` : "a mobile money"} prompt to <span className="font-semibold text-ink-950">{number ? formatMobileNumber(number) : "your phone"}</span> for <span className="font-semibold text-ink-950">{formatPrice(amount)}</span>.
      </p>
      <ol className="mx-auto mt-5 max-w-sm list-decimal space-y-1 rounded-xl bg-sand-50 py-4 pl-9 pr-4 text-left text-sm text-ink-800">
        <li>Open the prompt on your phone.</li>
        <li>Enter your mobile money PIN to approve.</li>
        <li>Keep this page open. It updates by itself.</li>
      </ol>
      {secondsLeft > 0 ? (
        <p className="mt-4 text-sm text-ink-700">Prompt expires in <span className="font-semibold tabular-nums text-brand-700">{minutes}:{seconds}</span></p>
      ) : (
        <p className="mx-auto mt-4 max-w-sm text-sm text-ink-700">No prompt yet? Check your status below. If it expired, you can try again in a moment.</p>
      )}
      {error ? <div className="mx-auto mt-4 max-w-sm text-left"><AuthMessage tone="error">{error}</AuthMessage></div> : null}
      <button type="button" onClick={onRefresh} disabled={refreshing} className="btn-secondary mx-auto mt-5 h-11 px-5 text-sm">
        <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" /> {refreshing ? "Checking…" : "I've approved it, check now"}
      </button>
      {payment?.referenceId ? <p className="mt-4 text-xs text-ink-700">Reference {payment.referenceId}</p> : null}
    </section>
  );
}

function CardHandover({ payment, amount, error, onBack, refreshing }: { payment: Payment | null; amount?: number; error: string | null; onBack: () => void; refreshing: boolean }) {
  const url = payment?.nextAction?.type === "redirect" ? payment.nextAction.url : "";
  return (
    <section className="card p-5 text-center sm:p-8" role="status" aria-live="polite">
      <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-brand-700">
        {url ? <Lock className="h-9 w-9" aria-hidden="true" /> : <LoaderCircle className="h-9 w-9 animate-spin" aria-hidden="true" />}
      </span>
      <h2 className="mt-5 text-2xl font-semibold text-ink-950">Taking you to the secure card page</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-ink-700">Lipila handles your card details. After you approve with your bank, you&apos;ll come back here automatically.</p>
      <p className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm text-emerald-900"><Lock className="h-4 w-4" aria-hidden="true" /> Amount <span className="font-semibold">{formatPrice(amount)}</span></p>
      {error ? <div className="mx-auto mt-4 max-w-sm text-left"><AuthMessage tone="error">{error}</AuthMessage></div> : null}
      <div className="mx-auto mt-6 grid max-w-sm gap-2">
        {url ? (
          <a href={url} className="btn bg-brand-600 h-12 text-base text-white hover:bg-brand-700">Continue to card page</a>
        ) : (
          <p className="text-sm text-ink-700">Preparing your secure card page…</p>
        )}
        <button type="button" onClick={onBack} disabled={refreshing} className="btn-secondary h-11 text-sm">{refreshing ? "Checking…" : "I've finished paying, check status"}</button>
      </div>
    </section>
  );
}

function PaymentSuccess({ orderId, orderNumber, payment, amount, lusakaDelivery }: { orderId: string; orderNumber?: string; payment: Payment | null; amount?: number; lusakaDelivery?: boolean }) {
  return (
    <section className="card p-5 text-center sm:p-8" role="status">
      <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 className="h-11 w-11" aria-hidden="true" /></span>
      <h2 className="mt-5 text-2xl font-semibold text-ink-950">Payment received</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-ink-700">Thank you. {formatPrice(amount)} paid for order <span className="font-semibold text-ink-950">{orderNumber || orderId}</span>. Our pharmacists are preparing it now.</p>
      {lusakaDelivery ? (
        <p className="mx-auto mt-5 flex max-w-sm items-center gap-3 rounded-xl bg-brand-50 p-4 text-left text-base font-semibold text-ink-950"><Truck className="h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" /> {site.delivery.lusakaPromise}</p>
      ) : null}
      <div className="mx-auto mt-5 max-w-sm rounded-xl bg-emerald-50 p-4 text-left text-sm leading-6 text-emerald-950">
        <p className="font-semibold">What happens next</p>
        <p>We&apos;ll keep you updated by email and phone, and you can follow every step from your order page.</p>
      </div>
      {payment?.referenceId ? <p className="mt-3 text-xs text-ink-700">Payment reference {payment.referenceId}</p> : null}
      <div className="mx-auto mt-6 grid max-w-sm gap-2">
        <a href={`/orders/${orderId}`} className="btn bg-brand-600 h-12 text-base text-white hover:bg-brand-700">Track my order</a>
        <a href="/products" className="btn-secondary h-11 text-sm">Continue shopping</a>
      </div>
    </section>
  );
}

function splitName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
  };
}
