"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Gift, PackageCheck, RotateCcw, ShoppingBag, SlidersHorizontal, Sparkles } from "lucide-react";
import { getLoyaltySummary, type LoyaltyEntry, type LoyaltySummary } from "@/lib/backend";
import { formatOrderDate } from "@/lib/order-status";
import { formatPrice } from "@/lib/site";
import { getAuthToken } from "@/lib/session";

const tiers = [
  { range: "Under K100", rate: "1.5%" },
  { range: "K100 to K499", rate: "2%" },
  { range: "K500 to K999", rate: "2.5%" },
  { range: "K1,000 and over", rate: "2.9%" },
];

/** How each kind of change to the balance is shown. Older entries have no type and were all earned. */
function describeEntry(entry: LoyaltyEntry) {
  const order = entry.orderNumber ? `order ${entry.orderNumber}` : "an order";
  switch (entry.type) {
    case "spent": return { icon: ShoppingBag, title: `Used on ${order}`, detail: "" };
    case "refunded": return { icon: RotateCcw, title: `Returned from cancelled ${order}`, detail: "" };
    case "adjustment": return { icon: SlidersHorizontal, title: entry.credit < 0 ? "Taken off by WeCure" : "Added by WeCure", detail: entry.reason || "" };
    default: return { icon: PackageCheck, title: `Earned on ${order}`, detail: `${(entry.rate * 100).toFixed(1)}% of ${formatPrice(entry.orderTotal)}` };
  }
}

export function RewardsClient() {
  const [summary, setSummary] = useState<LoyaltySummary | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;
    getLoyaltySummary(token).then(setSummary).catch(() => setError(true));
  }, []);

  const entries = summary?.entries || [];

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
      <div className="space-y-5">
        <section className="relative overflow-hidden rounded-2xl bg-plum-600 p-6 text-white sm:p-8" aria-labelledby="credit-balance">
          <Sparkles className="absolute -right-4 -top-4 h-32 w-32 text-white/10" aria-hidden="true" />
          <p id="credit-balance" className="text-sm font-medium text-plum-100">Your rewards credit</p>
          <p className="mt-1 text-4xl font-semibold tracking-tight sm:text-5xl">{error ? "–" : summary ? formatPrice(summary.availableCredit) : <span className="inline-block h-10 w-48 animate-pulse rounded-lg bg-white/20 align-middle" />}</p>
          <p className="mt-2 text-sm text-plum-100">
            {error ? "We couldn't load your credit right now. Please refresh the page." : summary && summary.availableCredit > 0 ? "Use it to pay for products when you check out." : "Your credit grows with every delivered order."}
          </p>
          <Link href="/products" className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-plum-700 hover:bg-plum-50">Shop and earn more</Link>
        </section>

        <section className="card" aria-labelledby="credit-history">
          <h2 id="credit-history" className="px-5 pt-5 font-semibold text-ink-950 sm:px-6">Credit history</h2>
          {entries.length ? (
            <ul className="mt-2 divide-y divide-sand-200">
              {entries.map((entry) => {
                const { icon: Icon, title, detail } = describeEntry(entry);
                const added = entry.credit >= 0;
                return (
                  <li key={entry.id} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${added ? "bg-emerald-50 text-emerald-700" : "bg-sand-100 text-ink-700"}`}><Icon className="h-4 w-4" aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="block break-words font-medium text-ink-950">{title}</span>
                      <span className="block break-words text-ink-700">{[detail, entry.createdAt ? formatOrderDate(entry.createdAt) : ""].filter(Boolean).join(" · ")}</span>
                    </span>
                    <span className={`shrink-0 font-semibold ${added ? "text-emerald-700" : "text-ink-950"}`}>{added ? "+" : "−"}{formatPrice(Math.abs(entry.credit))}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-5 pb-6 pt-3 text-sm text-ink-700 sm:px-6">
              {summary ? "No credit yet. You'll see credit here after your first order is delivered." : error ? "" : "Loading…"}
            </div>
          )}
        </section>
      </div>

      <section className="card p-5" aria-labelledby="how-rewards-work">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-plum-50 text-plum-600"><Gift className="h-5 w-5" aria-hidden="true" /></span>
        <h2 id="how-rewards-work" className="mt-3 font-semibold text-ink-950">How you earn</h2>
        <p className="mt-1 text-sm text-ink-700">Every account is enrolled for free. When an order is delivered, you earn a share of what you paid for the products as credit. Orders with a prescription count too, however you paid.</p>
        <table className="mt-4 w-full text-sm">
          <caption className="sr-only">Credit earned by order value</caption>
          <thead>
            <tr className="text-left text-xs text-ink-700"><th className="pb-2 font-medium">Order value</th><th className="pb-2 text-right font-medium">You earn</th></tr>
          </thead>
          <tbody className="divide-y divide-sand-200">
            {tiers.map((tier) => (
              <tr key={tier.range}><td className="py-2 text-ink-950">{tier.range}</td><td className="py-2 text-right font-semibold text-plum-600">{tier.rate}</td></tr>
            ))}
          </tbody>
        </table>
        <h2 className="mt-6 font-semibold text-ink-950">How you use it</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-ink-700">
          <li>Tick &ldquo;Use my rewards credit&rdquo; when you review your order.</li>
          <li>Credit pays for products. Delivery and the service fee are paid as usual, and at least K1 is left to pay.</li>
          <li>There is no minimum, and your credit doesn&apos;t expire.</li>
          <li>If an order is cancelled, the credit you used comes back.</li>
        </ul>
      </section>
    </div>
  );
}
