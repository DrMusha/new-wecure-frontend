"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, CircleDollarSign, FileText, MessageCircle, Phone, Star, Store, Truck } from "lucide-react";
import { AuthMessage } from "@/components/auth-message";
import { BuyAgainButton } from "@/components/account/buy-again-button";
import { OrderProgress } from "@/components/account/order-progress";
import { OrderStatusPill } from "@/components/account/order-status-pill";
import { createReview, getOrder, type Order } from "@/lib/backend";
import { canPay, formatOrderDate, getOrderStage, isPaid, isPickup, itemCount, orderLabel, stageHeadline } from "@/lib/order-status";
import { formatPrice, site } from "@/lib/site";
import { customerError } from "@/lib/customer-errors";
import { getAuthToken } from "@/lib/session";
import { cn } from "@/lib/utils";

type OrderDetailClientProps = { orderId: string };
type ReviewDraft = { rating: number; comment: string };

export function OrderDetailClient({ orderId }: OrderDetailClientProps) {
  const [token, setToken] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const value = getAuthToken();
    setToken(value);
    if (!value) return;
    getOrder(value, orderId)
      .then(setOrder)
      .catch(() => setError("We couldn't load this order. It may belong to another account, or the connection dropped."))
      .finally(() => setLoading(false));
  }, [orderId]);

  useEffect(() => {
    if (!token) return;
    const refresh = (event: Event) => {
      const detail = (event as CustomEvent<{ orderId?: string }>).detail;
      if (detail?.orderId !== orderId) return;
      getOrder(token, orderId).then(setOrder).catch(() => undefined);
    };
    window.addEventListener("wecure:payment-status", refresh);
    return () => window.removeEventListener("wecure:payment-status", refresh);
  }, [orderId, token]);

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading order">
        <div className="h-56 animate-pulse rounded-2xl bg-white" />
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="space-y-4">
        <AuthMessage tone="error">{error || "We couldn't find this order."}</AuthMessage>
        <Link href="/orders" className="btn-secondary"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to my orders</Link>
      </div>
    );
  }

  const stage = getOrderStage(order);
  const headline = stageHeadline(order);
  const pickup = isPickup(order);
  const paid = isPaid(order);
  const count = itemCount(order);
  const subtotal = order.merchandiseSubtotal ?? order.items?.reduce((sum, item) => sum + item.price * item.quantity, 0) ?? 0;
  const helpLink = `${site.whatsapp}?text=${encodeURIComponent(`Hi WeCure, I need help with order ${orderLabel(order)}.`)}`;

  return (
    <div className="space-y-5">
      <section className="card overflow-hidden" aria-labelledby="order-status">
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
          <div className="min-w-0">
            <p className="text-sm text-ink-700">
              Order <span className="font-semibold text-ink-950">{orderLabel(order)}</span> · Placed {formatOrderDate(order.createdAt, true)}
            </p>
            <h2 id="order-status" className="mt-1 text-xl font-semibold tracking-tight text-ink-950 sm:text-2xl">{headline.title}</h2>
            <p className="mt-1 max-w-xl text-sm text-ink-700">{headline.text}</p>
          </div>
          <OrderStatusPill order={order} className="self-start" />
        </div>

        {stage !== "cancelled" ? (
          <div className="px-2 pb-6 sm:px-6">
            <OrderProgress order={order} />
          </div>
        ) : null}

        <div className="flex flex-col gap-3 border-t border-sand-200 bg-sand-50/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm text-ink-700">
            {count} {count === 1 ? "item" : "items"} · Total <span className="font-semibold text-ink-950">{formatPrice(order.amount)}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {canPay(order) ? <Link href={`/checkout/${order.id}`} className="btn-primary">{order.payment ? "Continue payment" : `Pay ${formatPrice(order.amount)}`}</Link> : null}
            {stage === "delivered" || stage === "cancelled" ? <BuyAgainButton order={order} variant={stage === "delivered" ? "primary" : "secondary"} /> : null}
            <a href={helpLink} target="_blank" rel="noopener noreferrer" className="btn-secondary"><MessageCircle className="h-4 w-4" aria-hidden="true" /> Get help</a>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
        <ItemsCard order={order} token={token} canReview={stage === "delivered"} />

        <div className="space-y-4">
          <section className="card p-5" aria-labelledby="order-summary">
            <h2 id="order-summary" className="font-semibold text-ink-950">Payment summary</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-ink-700">Items</dt><dd className="text-ink-950">{formatPrice(subtotal)}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-ink-700">{pickup ? "Pickup" : "Delivery"}</dt><dd className="text-ink-950">{order.deliveryFee ? formatPrice(order.deliveryFee) : pickup ? "Free" : "Confirmed by our team"}</dd></div>
              {order.serviceFee ? <div className="flex justify-between gap-3"><dt className="text-ink-700">Service fee</dt><dd className="text-ink-950">{formatPrice(order.serviceFee)}</dd></div> : null}
              {order.loyaltyDiscount ? <div className="flex justify-between gap-3 text-emerald-700"><dt>Rewards discount</dt><dd>−{formatPrice(order.loyaltyDiscount)}</dd></div> : null}
              {order.loyaltyCredit ? <div className="flex justify-between gap-3 text-emerald-700"><dt>Rewards credit</dt><dd>−{formatPrice(order.loyaltyCredit)}</dd></div> : null}
              <div className="flex justify-between gap-3 border-t border-sand-200 pt-2 text-base font-semibold"><dt>Total</dt><dd>{formatPrice(order.amount)}</dd></div>
            </dl>
            <div className={cn("mt-4 flex items-start gap-2.5 rounded-xl p-3 text-sm", paid ? "bg-emerald-50 text-emerald-800" : stage === "cancelled" ? "bg-sand-100 text-ink-800" : "bg-amber-50 text-amber-900")}>
              {paid ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <CircleDollarSign className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
              <span>
                <span className="block font-semibold">{paid ? "Paid" : stage === "cancelled" ? "Not charged" : stage === "review" ? "Payment opens after review" : stage === "confirming" ? "Payment processing" : "Not paid yet"}</span>
                {order.payment?.provider ? <span className="block text-xs opacity-80">Via {order.payment.provider.replace(/[_-]/g, " ")}</span> : null}
                {order.payment?.referenceId ? <span className="block break-all text-xs opacity-80">Ref {order.payment.referenceId}</span> : null}
              </span>
            </div>
          </section>

          <section className="card p-5" aria-labelledby="order-delivery">
            <h2 id="order-delivery" className="flex items-center gap-2 font-semibold text-ink-950">
              {pickup ? <Store className="h-4 w-4 text-brand-600" aria-hidden="true" /> : <Truck className="h-4 w-4 text-brand-600" aria-hidden="true" />}
              {pickup ? "Branch pickup" : "Delivery"}
            </h2>
            <p className="mt-2 text-sm text-ink-700">
              {pickup
                ? "Collect from your chosen WeCure branch. Bring your order number."
                : order.deliveryClassification === "outside_lusaka"
                  ? "Delivery outside Lusaka. Our team will call to confirm timing."
                  : "Our rider will call the number on your order before arriving."}
            </p>
            {order.prescription || order.requiresReview ? (
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-plum-50 p-3 text-sm text-plum-700">
                <FileText className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                This order includes a prescription. A pharmacist checks it before we dispatch.
              </p>
            ) : null}
            <a href={`tel:${site.phone}`} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
              <Phone className="h-4 w-4" aria-hidden="true" /> {site.phoneDisplay}
            </a>
          </section>

          <Link href="/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All orders
          </Link>
        </div>
      </div>
    </div>
  );
}

function ItemsCard({ order, token, canReview }: { order: Order; token: string | null; canReview: boolean }) {
  const [drafts, setDrafts] = useState<Record<string, ReviewDraft>>({});
  const [messages, setMessages] = useState<Record<string, { tone: "success" | "error"; text: string }>>({});
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [openReview, setOpenReview] = useState<string | null>(null);

  async function submit(productId: string) {
    if (!token) return;
    const draft = drafts[productId] || { rating: 5, comment: "" };
    if (draft.comment.trim().length < 3) {
      setMessages((current) => ({ ...current, [productId]: { tone: "error", text: "Please write a few words about the product." } }));
      return;
    }
    setSubmitting(productId);
    try {
      await createReview(token, { orderId: order.id, productId, rating: draft.rating, comment: draft.comment.trim() });
      setMessages((current) => ({ ...current, [productId]: { tone: "success", text: "Thank you. Your review is published." } }));
      setOpenReview(null);
    } catch (reviewError) {
      setMessages((current) => ({ ...current, [productId]: { tone: "error", text: customerError(reviewError, "We couldn't submit your review.") } }));
    } finally {
      setSubmitting(null);
    }
  }

  return (
    <section className="card" aria-labelledby="order-items">
      <h2 id="order-items" className="px-5 pt-5 font-semibold text-ink-950 sm:px-6">Items in this order</h2>
      <ul className="mt-2 divide-y divide-sand-200">
        {order.items?.map((item) => {
          const draft = drafts[item.productId] || { rating: 5, comment: "" };
          const message = messages[item.productId];
          const reviewed = message?.tone === "success";
          return (
            <li key={item.productId} className="px-5 py-4 sm:px-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Link href={`/products/${item.productId}`} className="font-medium text-ink-950 hover:text-brand-700">{item.name}</Link>
                  <p className="mt-0.5 text-sm text-ink-700">{item.quantity} × {formatPrice(item.price)}</p>
                </div>
                <p className="shrink-0 font-semibold text-ink-950">{formatPrice(item.price * item.quantity)}</p>
              </div>

              {canReview ? (
                <div className="mt-3">
                  {message ? <p role="status" className={cn("text-sm", message.tone === "success" ? "text-emerald-700" : "text-red-700")}>{message.text}</p> : null}
                  {!reviewed && openReview !== item.productId ? (
                    <button type="button" onClick={() => setOpenReview(item.productId)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
                      <Star className="h-4 w-4" aria-hidden="true" /> Rate this product
                    </button>
                  ) : null}
                  {!reviewed && openReview === item.productId ? (
                    <div className="mt-2 rounded-xl border border-sand-200 bg-sand-50/70 p-3">
                      <fieldset>
                        <legend className="text-sm font-medium text-ink-950">Your rating</legend>
                        <div className="mt-1 flex gap-1">
                          {[1, 2, 3, 4, 5].map((value) => (
                            <button
                              key={value}
                              type="button"
                              aria-label={`${value} star${value === 1 ? "" : "s"}`}
                              aria-pressed={draft.rating === value}
                              onClick={() => setDrafts((current) => ({ ...current, [item.productId]: { ...draft, rating: value } }))}
                              className="rounded p-0.5"
                            >
                              <Star className={cn("h-6 w-6", value <= draft.rating ? "fill-amber-400 text-amber-400" : "text-sand-300")} aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      </fieldset>
                      <label htmlFor={`review-${item.productId}`} className="sr-only">Your review of {item.name}</label>
                      <textarea
                        id={`review-${item.productId}`}
                        value={draft.comment}
                        maxLength={1000}
                        rows={3}
                        onChange={(event) => setDrafts((current) => ({ ...current, [item.productId]: { ...draft, comment: event.target.value } }))}
                        placeholder="How did this product work for you?"
                        className="mt-2 w-full rounded-xl border border-sand-300 bg-white px-3 py-2 text-base outline-none focus-visible:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100 sm:text-sm"
                      />
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-xs text-ink-700">{draft.comment.length}/1,000</span>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => setOpenReview(null)} className="btn-ghost h-9 py-0">Cancel</button>
                          <button type="button" onClick={() => void submit(item.productId)} disabled={submitting === item.productId} className="btn-primary h-9 py-0">{submitting === item.productId ? "Sending…" : "Post review"}</button>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
