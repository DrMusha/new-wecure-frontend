"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, LoaderCircle, TriangleAlert } from "lucide-react";
import { getPayment, subscribeToPaymentStatus, type Payment } from "@/lib/backend";
import { getAuthToken } from "@/lib/session";

export function CardPaymentReturn() {
  const [payment, setPayment] = useState<Payment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => {
    const token = getAuthToken();
    const paymentId = window.sessionStorage.getItem("wecure:card-payment-id");
    if (!token || !paymentId) {
      setError("We could not identify this payment in this browser. Open your orders to check its current status.");
      return;
    }
    let active = true;
    getPayment(token, paymentId)
      .then((current) => { if (active) setPayment(current); })
      .catch(() => { if (active) setError("We could not retrieve your payment status. Please try again from your orders."); });
    stop.current = subscribeToPaymentStatus(token, paymentId, (current) => {
      if (active) setPayment(current);
    }, () => {});
    return () => { active = false; stop.current?.(); };
  }, []);

  const status = payment?.status;
  const success = status === "successful";
  const failed = status === "failed";
  return <section className="mx-auto max-w-xl rounded-[2rem] border border-sand-200 bg-white p-6 text-center shadow-sm sm:p-8" aria-live="polite">
    {success ? <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" aria-hidden="true" /> : failed || error ? <TriangleAlert className="mx-auto h-14 w-14 text-rose-600" aria-hidden="true" /> : <LoaderCircle className="mx-auto h-14 w-14 animate-spin text-brand-600" aria-hidden="true" />}
    <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-ink-900/55">Card payment</p>
    <h1 className="mt-2 text-3xl font-semibold text-ink-950">{success ? "Payment confirmed" : failed ? "Payment failed" : error ? "Check payment status" : "Confirming your payment"}</h1>
    <p className="mt-3 text-sm leading-6 text-ink-900/65">{success ? "Your order can now be processed." : failed ? payment?.failureMessage || "Your card payment was not completed. You can try again from your order." : error || "We are waiting for Lipila’s confirmed payment result. Keep this page open while we check."}</p>
    {payment?.referenceId ? <p className="mt-4 text-xs font-semibold text-ink-900/60">Reference: {payment.referenceId}</p> : null}
    <div className="mt-6 flex justify-center gap-3"><Link href="/orders" className="rounded-full bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-800">View orders</Link>{payment?.orderId ? <Link href={`/orders/${payment.orderId}`} className="rounded-full border border-sand-200 px-5 py-3 text-sm font-semibold text-ink-900 hover:bg-sand-50">View order</Link> : null}</div>
  </section>;
}
