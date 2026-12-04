"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronRight, PackageSearch, Store, Truck } from "lucide-react";
import { AuthMessage } from "@/components/auth-message";
import { BuyAgainButton } from "@/components/account/buy-again-button";
import { OrderStatusPill } from "@/components/account/order-status-pill";
import { getOrders, type Order } from "@/lib/backend";
import { canPay, formatOrderDate, getOrderGroup, getOrderStage, isPickup, itemCount, orderLabel, type OrderGroup } from "@/lib/order-status";
import { formatPrice } from "@/lib/site";
import { getAuthToken } from "@/lib/session";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 8;

type Filter = "all" | OrderGroup;

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "to-pay", label: "To pay" },
  { value: "in-progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

function isFilter(value: string | null): value is Filter {
  return filters.some((filter) => filter.value === value);
}

export function OrdersClient() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("show");
    if (isFilter(requested)) setFilter(requested);

    const token = getAuthToken();
    if (!token) return;
    getOrders(token)
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setError("We couldn't load your orders right now. Please refresh the page or try again shortly."))
      .finally(() => setLoading(false));
  }, []);

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { all: orders.length, "to-pay": 0, "in-progress": 0, completed: 0, cancelled: 0 };
    orders.forEach((order) => { result[getOrderGroup(order)] += 1; });
    return result;
  }, [orders]);

  const filtered = useMemo(() => (filter === "all" ? orders : orders.filter((order) => getOrderGroup(order) === filter)), [orders, filter]);

  function chooseFilter(value: Filter) {
    setFilter(value);
    setVisible(PAGE_SIZE);
    const url = new URL(window.location.href);
    if (value === "all") url.searchParams.delete("show");
    else url.searchParams.set("show", value);
    window.history.replaceState(null, "", url.toString());
  }

  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Loading orders">
        {Array.from({ length: 3 }, (_, index) => <div key={index} className="h-40 animate-pulse rounded-2xl bg-white" />)}
      </div>
    );
  }

  if (error) return <AuthMessage tone="error">{error}</AuthMessage>;

  if (orders.length === 0) {
    return (
      <section className="card p-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-700"><PackageSearch className="h-6 w-6" aria-hidden="true" /></span>
        <h2 className="mt-4 text-lg font-semibold text-ink-950">No orders yet</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-ink-700">When you place an order, you can pay, track it and see your receipt here.</p>
        <Link href="/products" className="btn-primary mt-5">Start shopping</Link>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Filter orders" className="-mx-4 flex gap-2 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:px-0">
        {filters.filter((item) => item.value === "all" || counts[item.value] > 0 || item.value === "to-pay" || item.value === "in-progress" || item.value === "completed").map((item) => {
          const selected = filter === item.value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => chooseFilter(item.value)}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium ring-1 ring-inset transition",
                selected ? "bg-ink-950 text-white ring-ink-950" : "bg-white text-ink-800 ring-sand-200 hover:ring-brand-200",
              )}
            >
              {item.label}
              <span className={cn("rounded-full px-1.5 text-xs", selected ? "bg-white/20" : "bg-sand-100 text-ink-700")}>{counts[item.value]}</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="card p-6 text-center text-sm text-ink-700">
          No orders here. <button type="button" onClick={() => chooseFilter("all")} className="font-semibold text-brand-700 hover:underline">Show all orders</button>
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.slice(0, visible).map((order) => <OrderCard key={order.id} order={order} />)}
        </ul>
      )}

      {filtered.length > visible ? (
        <div className="text-center">
          <button type="button" onClick={() => setVisible((value) => value + PAGE_SIZE)} className="btn-secondary">
            Show more orders ({filtered.length - visible} left)
          </button>
        </div>
      ) : null}
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  const stage = getOrderStage(order);
  const count = itemCount(order);
  const items = order.items || [];
  const pickup = isPickup(order);

  return (
    <li className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-200 bg-sand-50/70 px-4 py-3 sm:px-5">
        <p className="text-sm text-ink-700">
          <span className="font-semibold text-ink-950">{orderLabel(order)}</span> · {formatOrderDate(order.createdAt)}
        </p>
        <OrderStatusPill order={order} />
      </div>

      <Link href={`/orders/${order.id}`} className="group flex items-center gap-4 px-4 py-4 transition hover:bg-sand-50/50 sm:px-5">
        <div className="min-w-0 flex-1">
          <ul className="space-y-0.5 text-sm">
            {items.slice(0, 3).map((item) => (
              <li key={item.productId} className="truncate text-ink-950">
                <span className="text-ink-700">{item.quantity}×</span> {item.name}
              </li>
            ))}
            {items.length > 3 ? <li className="text-ink-700">and {items.length - 3} more</li> : null}
          </ul>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-700">
            <span className="inline-flex items-center gap-1">{pickup ? <Store className="h-3.5 w-3.5" aria-hidden="true" /> : <Truck className="h-3.5 w-3.5" aria-hidden="true" />}{pickup ? "Branch pickup" : "Delivery"}</span>
            <span>{count} {count === 1 ? "item" : "items"}</span>
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xs text-ink-700">Total</p>
          <p className="font-semibold text-ink-950">{formatPrice(order.amount)}</p>
        </div>
        <ChevronRight className="hidden h-5 w-5 shrink-0 text-ink-700 transition group-hover:translate-x-0.5 sm:block" aria-hidden="true" />
      </Link>

      <div className="flex flex-wrap gap-2 border-t border-sand-200 px-4 py-3 sm:px-5">
        {canPay(order) ? <Link href={`/checkout/${order.id}`} className="btn-primary h-10 py-0">Pay now</Link> : null}
        <Link href={`/orders/${order.id}`} className="btn-secondary h-10 py-0">{stage === "delivered" || stage === "cancelled" ? "View receipt" : "Track order"}</Link>
        {stage === "delivered" || stage === "cancelled" ? <BuyAgainButton order={order} className="h-10 py-0" /> : null}
      </div>
    </li>
  );
}
