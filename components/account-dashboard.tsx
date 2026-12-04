"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, FileUp, Gift, HeartPulse, LogOut, Package } from "lucide-react";
import { getLoyaltySummary, getOrders, type Order } from "@/lib/backend";
import { formatPrice } from "@/lib/site";
import { clearAuthSession, getAuthToken, getAuthUser, type AuthUser } from "@/lib/session";

function getInitials(user: AuthUser | null) {
  const base = (user?.name || user?.email || "Account").trim();
  const parts = base.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return base.slice(0, 2).toUpperCase();
}

export function AccountDashboard() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [credit, setCredit] = useState<number | null>(null);

  useEffect(() => {
    const currentUser = getAuthUser();
    if (!currentUser) {
      router.replace("/auth/login?next=/account");
      return;
    }

    setUser(currentUser);
    setReady(true);
    const token = getAuthToken();
    if (!token) return;
    getOrders(token).then((list) => setOrders(Array.isArray(list) ? list : [])).catch(() => undefined).finally(() => setOrdersLoading(false));
    getLoyaltySummary(token).then((summary) => setCredit(Number(summary?.availableCredit ?? 0))).catch(() => undefined);
  }, [router]);

  function handleLogout() {
    clearAuthSession();
    router.replace("/auth/login");
    router.refresh();
  }

  if (!ready || !user) {
    return (
      <div className="grid gap-4 md:grid-cols-3" aria-busy="true" aria-label="Loading your account">
        {Array.from({ length: 3 }, (_, index) => <div key={index} className="h-32 animate-pulse rounded-2xl bg-white" />)}
      </div>
    );
  }

  const initials = getInitials(user);
  const latestOrders = orders.slice(0, 3);
  const unpaid = orders.find((order) => order.paymentEligible !== false && !order.requiresReview && order.payment?.status !== "successful" && (order.status || "").toLowerCase() === "pending");
  const shortcuts = [
    { href: "/orders", title: "My orders", description: "Track payment and delivery", icon: Package },
    { href: "/medical-card", title: "Health card", description: "Allergies, medication & readings", icon: HeartPulse },
    { href: "/prescription", title: "Upload prescription", description: "A pharmacist reviews it", icon: FileUp },
    { href: "/loyalty", title: "Rewards", description: "Your credit and history", icon: Gift },
  ];

  return (
    <div className="space-y-6">
      <section className="card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-600 text-lg font-semibold text-white">{initials}</span>
          <div className="min-w-0">
            <h2 className="truncate text-xl font-semibold text-ink-950">Hello, {(user.name || "there").split(" ")[0]}</h2>
            <p className="truncate text-sm text-ink-700">{user.email}</p>
          </div>
        </div>
        <button type="button" onClick={handleLogout} className="btn-secondary self-start sm:self-auto">
          <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
        </button>
      </section>

      {unpaid ? (
        <Link href={`/checkout/${unpaid.id}`} className="flex items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 hover:bg-amber-100">
          <span><span className="font-semibold">Order {unpaid.orderNumber || unpaid.id} is waiting for payment.</span> Complete payment so we can start preparing it.</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold">Pay now <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
        </Link>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        <section className="card p-5 sm:p-6" aria-labelledby="recent-orders">
          <div className="flex items-center justify-between gap-3">
            <h2 id="recent-orders" className="text-lg font-semibold text-ink-950">Recent orders</h2>
            {orders.length > 0 ? <Link href="/orders" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link> : null}
          </div>
          {ordersLoading ? (
            <div className="mt-4 space-y-3">{Array.from({ length: 2 }, (_, index) => <div key={index} className="h-16 animate-pulse rounded-xl bg-sand-100" />)}</div>
          ) : latestOrders.length > 0 ? (
            <ul className="mt-4 divide-y divide-sand-200">
              {latestOrders.map((order) => (
                <li key={order.id}>
                  <Link href={`/orders/${order.id}`} className="flex items-center justify-between gap-4 py-3 hover:text-brand-700">
                    <span className="min-w-0">
                      <span className="block font-medium text-ink-950">Order {order.orderNumber || order.id}</span>
                      <span className="block text-sm text-ink-700">{order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""} · {order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0} items · {formatPrice(order.amount)}</span>
                    </span>
                    <StatusPill status={order.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-xl bg-sand-50 p-6 text-center">
              <p className="font-medium text-ink-950">No orders yet</p>
              <p className="mt-1 text-sm text-ink-700">When you place an order, you can track it here.</p>
              <Link href="/products" className="btn-primary mt-4">Start shopping</Link>
            </div>
          )}
        </section>

        <div className="space-y-4">
          {credit !== null ? (
            <Link href="/loyalty" className="block rounded-2xl bg-plum-600 p-5 text-white hover:bg-plum-700">
              <p className="text-sm text-plum-100">Rewards credit</p>
              <p className="mt-1 text-2xl font-semibold">{formatPrice(credit)}</p>
              <p className="mt-1 text-xs text-plum-100">Earned on delivered orders</p>
            </Link>
          ) : null}
          <nav aria-label="Account shortcuts" className="card divide-y divide-sand-200">
            {shortcuts.map(({ href, title, description, icon: Icon }) => (
              <Link key={href} href={href} className="group flex items-center gap-3 p-4 hover:bg-sand-50">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink-950">{title}</span>
                  <span className="block text-xs text-ink-700">{description}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-ink-700 transition group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}

export function StatusPill({ status }: { status?: string }) {
  const value = (status || "pending").toLowerCase();
  const tone =
    value.includes("deliver") || value.includes("complete") ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
    : value.includes("cancel") || value.includes("fail") ? "bg-red-50 text-red-700 ring-red-200"
    : value.includes("process") || value.includes("paid") || value.includes("ship") || value.includes("dispatch") ? "bg-brand-50 text-brand-800 ring-brand-200"
    : "bg-amber-50 text-amber-900 ring-amber-200";
  const label = value.replace(/[-_]/g, " ");
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${tone}`}>{label}</span>;
}
