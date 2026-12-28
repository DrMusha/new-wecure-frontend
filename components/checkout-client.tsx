"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Lock, ReceiptText } from "lucide-react";
import { formatPrice } from "@/lib/site";
import { AuthMessage } from "@/components/auth-message";
import { PaymentPanel } from "@/components/payment-panel";
import { SectionMessage } from "@/components/section-message";
import { getOrder, type Order } from "@/lib/backend";
import { customerError } from "@/lib/customer-errors";
import { isLusakaDelivery } from "@/lib/order-status";
import { getAuthToken } from "@/lib/session";
import { cn } from "@/lib/utils";

type CheckoutClientProps = {
  orderId: string;
};

const MOBILE_ITEM_LIMIT = 3;

export function CheckoutClient({ orderId }: CheckoutClientProps) {
  const [token, setToken] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [itemsOpen, setItemsOpen] = useState(false);

  useEffect(() => {
    setToken(getAuthToken());
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    getOrder(token, orderId)
      .then(setOrder)
      .catch((err) => setError(customerError(err, "We couldn't load this order. Please try again.")))
      .finally(() => setLoading(false));
  }, [orderId, token]);

  useEffect(() => {
    if (!token) return;

    const refreshOrderAfterPayment = (event: Event) => {
      const detail = (event as CustomEvent<{ orderId?: string }>).detail;
      if (detail?.orderId !== orderId) return;
      getOrder(token, orderId).then(setOrder).catch(() => undefined);
    };

    window.addEventListener("wecure:payment-status", refreshOrderAfterPayment);
    return () => window.removeEventListener("wecure:payment-status", refreshOrderAfterPayment);
  }, [orderId, token]);

  const itemCount = useMemo(
    () => order?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0,
    [order?.items],
  );
  const visibleItems = itemsOpen ? order?.items || [] : (order?.items || []).slice(0, MOBILE_ITEM_LIMIT);
  const hiddenItemCount = Math.max((order?.items?.length || 0) - MOBILE_ITEM_LIMIT, 0);

  if (!token) {
    return (
      <SectionMessage
        title="Sign in to continue"
        description="Please sign in to complete payment for this order."
        action={{ href: `/auth/login?next=/checkout/${orderId}`, label: "Sign in" }}
      />
    );
  }

  if (loading) {
    return <SectionMessage title="Loading checkout" description="Fetching your order and payment details." />;
  }

  if (!order) {
    return <SectionMessage title="We couldn't open this order" description={error || "We could not find this order."} action={{ href: "/orders", label: "My orders" }} />;
  }

  const subtotal = Number(order.merchandiseSubtotal ?? (order.items || []).reduce((sum, item) => sum + item.price * item.quantity, 0));
  const fee = Number(order.deliveryFee || 0);

  return (
    <div className="grid gap-4 pb-28 md:pb-0 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
      <details className="card group px-4 py-3 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm">
          <span className="min-w-0 truncate font-semibold text-ink-950">Order {order.orderNumber || order.id} · {itemCount} {itemCount === 1 ? "item" : "items"}</span>
          <span className="flex shrink-0 items-center gap-1 font-semibold text-ink-950">{order.paymentEligible === false ? "Fee to confirm" : formatPrice(order.amount)}<ChevronDown className="h-4 w-4 text-ink-700 transition group-open:rotate-180" aria-hidden="true" /></span>
        </summary>
        <ul className="mt-3 space-y-2 border-t border-sand-200 pt-3 text-sm">
          {(order.items || []).map((item) => (
            <li key={item.productId} className="flex justify-between gap-3"><span className="min-w-0 text-ink-900">{item.quantity} × {item.name}</span><span className="shrink-0">{formatPrice(item.price * item.quantity)}</span></li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1.5 border-t border-sand-200 pt-3 text-sm">
          {order.loyaltyDiscount ? <div className="flex justify-between text-emerald-700"><dt>Rewards discount</dt><dd>−{formatPrice(order.loyaltyDiscount)}</dd></div> : null}
          {order.loyaltyCredit ? <div className="flex justify-between text-emerald-700"><dt>Rewards credit</dt><dd>−{formatPrice(order.loyaltyCredit)}</dd></div> : null}
          <div className="flex justify-between"><dt className="text-ink-700">{order.deliveryMethod === "pickup" ? "Collection" : "Delivery"}</dt><dd>{fee > 0 ? formatPrice(fee) : order.deliveryClassification === "outside_lusaka" ? "To be confirmed" : "Free"}</dd></div>
          {order.serviceFee ? <div className="flex justify-between"><dt className="text-ink-700">Service fee</dt><dd>{formatPrice(order.serviceFee)}</dd></div> : null}
          <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatPrice(order.amount)}</dd></div>
        </dl>
      </details>
      <div className="min-w-0">
        {order.requiresReview ? (
          <SectionMessage
            title="We're reviewing your prescription"
            description="Thank you for your order. A WeCure pharmacist will review your prescription and contact you shortly to confirm availability, price and payment before your order is prepared."
          />
        ) : order.paymentEligible === false ? (
          <SectionMessage
            title="We'll confirm your delivery fee"
            description="Your order is saved. Delivery outside Lusaka usually costs K35 to K99 depending on where you are. A WeCure team member will contact you to confirm the fee, then you can pay here or from My orders in one step."
          />
        ) : (
          <PaymentPanel orderId={order.id} amount={order.amount} orderNumber={order.orderNumber} lusakaDelivery={isLusakaDelivery(order)} />
        )}
      </div>

      <aside aria-label="Order summary" className="hidden lg:sticky lg:top-36 lg:block">
        <div className="card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink-950">Order summary</h2>
              <p className="mt-0.5 text-xs text-ink-700">Order {order.orderNumber || order.id} · {itemCount} {itemCount === 1 ? "item" : "items"}</p>
            </div>
            <ReceiptText className="h-5 w-5 text-ink-700" aria-hidden="true" />
          </div>

          {error ? <div className="mt-4"><AuthMessage tone="error">{error}</AuthMessage></div> : null}

          <ul className="mt-4 space-y-2.5 border-b border-sand-200 pb-4">
            {visibleItems.map((item) => (
              <li key={item.productId} className="flex items-start justify-between gap-3 text-sm">
                <span className="min-w-0 text-ink-900"><span className="font-medium">{item.quantity} ×</span> {item.name}</span>
                <span className="shrink-0 font-medium">{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          {hiddenItemCount > 0 ? (
            <button type="button" onClick={() => setItemsOpen((current) => !current)} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
              {itemsOpen ? "Show less" : `Show ${hiddenItemCount} more`}
              <ChevronDown className={cn("h-4 w-4 transition", itemsOpen ? "rotate-180" : "")} aria-hidden="true" />
            </button>
          ) : null}

          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-ink-700">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
            {order.loyaltyDiscount ? <div className="flex justify-between text-emerald-700"><dt>Rewards discount</dt><dd>−{formatPrice(order.loyaltyDiscount)}</dd></div> : null}
            {order.loyaltyCredit ? <div className="flex justify-between text-emerald-700"><dt>Rewards credit</dt><dd>−{formatPrice(order.loyaltyCredit)}</dd></div> : null}
            <div className="flex justify-between"><dt className="text-ink-700">{order.deliveryMethod === "pickup" ? "Collection" : "Delivery"}</dt><dd>{fee > 0 ? formatPrice(fee) : order.deliveryClassification === "outside_lusaka" ? "To be confirmed" : "Free"}</dd></div>
            {order.serviceFee ? <div className="flex justify-between"><dt className="text-ink-700">Service fee</dt><dd>{formatPrice(order.serviceFee)}</dd></div> : null}
            <div className="flex items-baseline justify-between border-t border-sand-200 pt-3"><dt className="text-base font-semibold">Total to pay</dt><dd className="text-xl font-semibold">{formatPrice(order.amount)}</dd></div>
          </dl>

          <Link href={`/orders/${order.id}`} className="mt-4 inline-flex text-sm font-semibold text-brand-700 hover:underline">View order details</Link>
        </div>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-700"><Lock className="h-3.5 w-3.5" aria-hidden="true" /> Payments are processed securely by Lipila.</p>
      </aside>
    </div>
  );
}
