"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertCircle, ArrowRight, ChevronRight, ClipboardList, FileUp, Gift, HeartPulse, LogOut, MessageCircle, Package, ShoppingBag } from "lucide-react";
import { AccountHelpCard, getInitials, useSignOut } from "@/components/account/account-sidebar";
import { BuyAgainButton } from "@/components/account/buy-again-button";
import { OrderProgress } from "@/components/account/order-progress";
import { OrderStatusPill } from "@/components/account/order-status-pill";
import { getLoyaltySummary, getMedicalCard, getOrders, type Order } from "@/lib/backend";
import { canPay, formatOrderDate, getOrderGroup, getOrderStage, itemCount, itemSummary, orderLabel, stageHeadline } from "@/lib/order-status";
import { formatPrice, site } from "@/lib/site";
import { getAuthToken, getAuthUser, type AuthUser } from "@/lib/session";

type HealthCardState = "loading" | "missing" | "active";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function AccountDashboard() {
  const signOut = useSignOut();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState(false);
  const [credit, setCredit] = useState<number | null>(null);
  const [healthCard, setHealthCard] = useState<HealthCardState>("loading");

  useEffect(() => {
    setUser(getAuthUser());
    const token = getAuthToken();
    if (!token) return;
    getOrders(token)
      .then((list) => setOrders(Array.isArray(list) ? list : []))
      .catch(() => setOrdersError(true))
      .finally(() => setOrdersLoading(false));
    getLoyaltySummary(token).then((summary) => setCredit(Number(summary?.availableCredit ?? 0))).catch(() => setCredit(null));
    getMedicalCard(token).then((card) => setHealthCard(card ? "active" : "missing")).catch(() => setHealthCard("missing"));
  }, []);

  const firstName = (user?.name || "").split(" ")[0];
  const unpaid = orders.filter(canPay);
  const active = orders.filter((order) => getOrderGroup(order) === "in-progress");
  const spotlight = unpaid[0] || active[0] || orders[0];
  const recent = orders.filter((order) => order !== spotlight).slice(0, 3);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Phones and tablets: who is signed in (desktop shows this in the sidebar). */}
      <section className="card flex items-center justify-between gap-3 p-4 lg:hidden">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white" aria-hidden="true">{getInitials(user)}</span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink-950">{greeting()}{firstName ? `, ${firstName}` : ""}</p>
            <p className="truncate text-sm text-ink-700">{user?.email}</p>
          </div>
        </div>
        <button type="button" onClick={signOut} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-ink-700 ring-1 ring-inset ring-sand-200 hover:text-red-700">
          <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
        </button>
      </section>

      <p className="hidden text-lg font-medium text-ink-800 lg:block">{greeting()}{firstName ? `, ${firstName}` : ""}. Here&apos;s what&apos;s happening with your orders.</p>

      {unpaid.length > 0 ? (
        <Link href={`/checkout/${unpaid[0].id}`} className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 transition hover:bg-amber-100">
          <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{unpaid.length === 1 ? `Order ${orderLabel(unpaid[0])} is waiting for payment` : `${unpaid.length} orders are waiting for payment`}</span>
            <span className="block text-amber-900/80">Pay {formatPrice(unpaid[0].amount)} with mobile money so we can start preparing it.</span>
          </span>
          <span className="hidden shrink-0 items-center gap-1 font-semibold sm:inline-flex">Pay now <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
          <ChevronRight className="h-5 w-5 shrink-0 sm:hidden" aria-hidden="true" />
        </Link>
      ) : null}

      <section aria-label="Account summary" className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <Link href="/orders?show=in-progress" className="card group p-4 transition hover:border-brand-200 sm:p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Package className="h-5 w-5" aria-hidden="true" /></span>
          <p className="mt-3 text-2xl font-semibold text-ink-950">{ordersLoading ? "–" : active.length + unpaid.length}</p>
          <p className="text-sm text-ink-700">Open {active.length + unpaid.length === 1 ? "order" : "orders"}</p>
        </Link>
        <Link href="/loyalty" className="card group p-4 transition hover:border-plum-200 sm:p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-plum-50 text-plum-600"><Gift className="h-5 w-5" aria-hidden="true" /></span>
          <p className="mt-3 truncate text-2xl font-semibold text-ink-950">{credit === null ? "–" : formatPrice(credit)}</p>
          <p className="text-sm text-ink-700">Rewards credit</p>
        </Link>
        <Link href="/medical-card" className="card group col-span-2 flex items-center gap-3 p-4 transition hover:border-brand-200 sm:col-span-1 sm:block sm:p-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><HeartPulse className="h-5 w-5" aria-hidden="true" /></span>
          <span className="min-w-0 flex-1 sm:mt-3 sm:block">
            <span className="block text-base font-semibold text-ink-950 sm:text-2xl">{healthCard === "loading" ? "–" : healthCard === "active" ? "Active" : "Not set up"}</span>
            <span className="block text-sm text-ink-700">{healthCard === "missing" ? "Set up your health card" : "Health card"}</span>
          </span>
          <ChevronRight className="h-5 w-5 text-ink-700 sm:hidden" aria-hidden="true" />
        </Link>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_18rem] xl:items-start">
        <div className="space-y-5">
          {ordersLoading ? (
            <div className="card h-56 animate-pulse" aria-busy="true" aria-label="Loading orders" />
          ) : ordersError ? (
            <div className="card p-6 text-sm text-ink-700">We couldn&apos;t load your orders right now. Please refresh the page.</div>
          ) : spotlight ? (
            <SpotlightOrder order={spotlight} />
          ) : (
            <section className="card p-6 text-center sm:p-8">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-700"><ShoppingBag className="h-6 w-6" aria-hidden="true" /></span>
              <h2 className="mt-4 text-lg font-semibold text-ink-950">No orders yet</h2>
              <p className="mx-auto mt-1 max-w-sm text-sm text-ink-700">Browse genuine medicines and everyday health products. Pay with mobile money and we&apos;ll deliver anywhere in Zambia.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Link href="/products" className="btn-primary">Start shopping</Link>
                <Link href="/prescription" className="btn-secondary">Upload a prescription</Link>
              </div>
            </section>
          )}

          {recent.length > 0 ? (
            <section className="card" aria-labelledby="recent-orders">
              <div className="flex items-center justify-between gap-3 px-5 pt-5">
                <h2 id="recent-orders" className="font-semibold text-ink-950">Recent orders</h2>
                <Link href="/orders" className="text-sm font-semibold text-brand-700 hover:underline">See all orders</Link>
              </div>
              <ul className="mt-2 divide-y divide-sand-200">
                {recent.map((order) => (
                  <li key={order.id}>
                    <Link href={`/orders/${order.id}`} className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-sand-50">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink-950">{itemSummary(order) || `Order ${orderLabel(order)}`}</span>
                        <span className="block text-xs text-ink-700">{orderLabel(order)} · {formatOrderDate(order.createdAt)} · {formatPrice(order.amount)}</span>
                      </span>
                      <OrderStatusPill order={order} />
                      <ChevronRight className="h-4 w-4 shrink-0 text-ink-700" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <div className="space-y-4">
          <nav aria-label="Quick actions" className="card p-2">
            <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-700">Quick actions</p>
            {[
              { href: "/prescription", title: "Upload a prescription", text: "A pharmacist checks it for you", icon: FileUp },
              { href: "/orders", title: "Order history", text: "Receipts, tracking and buy again", icon: ClipboardList },
              { href: "/medical-card", title: "Health card", text: "Allergies, medication, readings", icon: HeartPulse },
            ].map(({ href, title, text, icon: Icon }) => (
              <Link key={href} href={href} className="group flex items-center gap-3 rounded-xl p-3 transition hover:bg-sand-50">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink-950">{title}</span>
                  <span className="block text-xs text-ink-700">{text}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-ink-700 transition group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            ))}
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 rounded-xl p-3 transition hover:bg-sand-50">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><MessageCircle className="h-4 w-4" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-ink-950">Ask a pharmacist</span>
                <span className="block text-xs text-ink-700">Free advice on WhatsApp, 24/7</span>
              </span>
              <ChevronRight className="h-4 w-4 text-ink-700 transition group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
          </nav>
          <AccountHelpCard className="lg:hidden" />
        </div>
      </div>
    </div>
  );
}

function SpotlightOrder({ order }: { order: Order }) {
  const headline = stageHeadline(order);
  const stage = getOrderStage(order);
  const count = itemCount(order);

  return (
    <section className="card overflow-hidden" aria-labelledby="spotlight-order">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div className="min-w-0">
          <p className="text-sm text-ink-700">
            {stage === "delivered" || stage === "cancelled" ? "Your last order" : "Your latest order"} · <span className="font-medium text-ink-950">{orderLabel(order)}</span>
          </p>
          <h2 id="spotlight-order" className="mt-1 text-xl font-semibold tracking-tight text-ink-950">{headline.title}</h2>
          <p className="mt-1 text-sm text-ink-700">{headline.text}</p>
        </div>
        <OrderStatusPill order={order} className="self-start" />
      </div>

      <div className="px-3 pb-5 sm:px-6">
        <OrderProgress order={order} compact />
      </div>

      <div className="flex flex-col gap-4 border-t border-sand-200 bg-sand-50/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0 text-sm">
          <p className="truncate font-medium text-ink-950">{itemSummary(order)}</p>
          <p className="text-ink-700">{count} {count === 1 ? "item" : "items"} · {formatPrice(order.amount)} · {formatOrderDate(order.createdAt)}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {canPay(order) ? <Link href={`/checkout/${order.id}`} className="btn-primary">Pay {formatPrice(order.amount)}</Link> : null}
          {stage === "delivered" ? <BuyAgainButton order={order} variant="primary" /> : null}
          <Link href={`/orders/${order.id}`} className="btn-secondary">{stage === "delivered" ? "View receipt" : "Track order"}</Link>
        </div>
      </div>
    </section>
  );
}
