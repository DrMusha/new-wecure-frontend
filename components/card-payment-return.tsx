"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, LoaderCircle, TriangleAlert, XCircle } from "lucide-react";
import { formatPrice } from "@/lib/site";
import { getPayment, subscribeToPaymentStatus, type Payment } from "@/lib/backend";
import { friendlyPaymentFailure } from "@/lib/payment-ui";
import { getAuthToken } from "@/lib/session";

export function CardPaymentReturn() {
  const [payment, setPayment] = useState<Payment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => {
    const token = getAuthToken();
    const paymentId = window.sessionStorage.getItem("wecure:card-payment-id");
    if (!token || !paymentId) {
      setError("We couldn't match this payment to this browser. Open My orders to see its status.");
      return;
    }
    let active = true;
    getPayment(token, paymentId)
      .then((current) => { if (active) setPayment(current); })
      .catch(() => { if (active) setError("We couldn't load your payment status. Open My orders to check it."); });
    stop.current = subscribeToPaymentStatus(token, paymentId, (current) => {
      if (active) setPayment(current);
    }, () => {});
    return () => { active = false; stop.current?.(); };
  }, []);

  const status = payment?.status;
  const success = status === "successful";
  const failed = status === "failed";
  const orderHref = payment?.orderId ? `/orders/${payment.orderId}` : "/orders";
  const retryHref = payment?.orderId ? `/checkout/${payment.orderId}` : "/orders";

  return (
    <section className="card mx-auto max-w-xl p-6 text-center sm:p-8" aria-live="polite">
      <span className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${success ? "bg-emerald-50 text-emerald-600" : failed ? "bg-red-50 text-red-600" : error ? "bg-amber-50 text-amber-600" : "bg-brand-50 text-brand-600"}`}>
        {success ? <CheckCircle2 className="h-11 w-11" aria-hidden="true" /> : failed ? <XCircle className="h-10 w-10" aria-hidden="true" /> : error ? <TriangleAlert className="h-10 w-10" aria-hidden="true" /> : <LoaderCircle className="h-10 w-10 animate-spin" aria-hidden="true" />}
      </span>
      <h1 className="mt-5 text-2xl font-semibold text-ink-950 sm:text-3xl">{success ? "Payment received" : failed ? "Payment didn't go through" : error ? "Check your payment" : "Confirming your card payment"}</h1>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-ink-700">
        {success
          ? `Thank you. ${payment?.amount ? `${formatPrice(payment.amount)} paid. ` : ""}Our pharmacists are preparing your order now.`
          : failed
            ? `${friendlyPaymentFailure(payment?.failureMessage, "card")} No money was taken, and your order is still saved.`
            : error || "We're waiting for your bank's answer. This usually takes a few seconds, so keep this page open."}
      </p>
      {payment?.referenceId ? <p className="mt-3 text-xs text-ink-700">Payment reference {payment.referenceId}</p> : null}
      <div className="mx-auto mt-6 grid max-w-sm gap-2">
        {success ? (
          <>
            <Link href={orderHref} className="btn h-12 bg-brand-600 text-base text-white hover:bg-brand-700">Track my order</Link>
            <Link href="/products" className="btn-secondary h-11 text-sm">Continue shopping</Link>
          </>
        ) : failed ? (
          <>
            <Link href={retryHref} className="btn h-12 bg-brand-600 text-base text-white hover:bg-brand-700">Try again</Link>
            <Link href={retryHref} className="btn-secondary h-11 text-sm">Pay with mobile money instead</Link>
          </>
        ) : (
          <Link href={orderHref} className="btn-secondary h-11 text-sm">{error ? "Open My orders" : "View my order"}</Link>
        )}
      </div>
    </section>
  );
}
