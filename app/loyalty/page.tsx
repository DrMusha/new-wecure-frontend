"use client";

import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import Link from "next/link";
import { getLoyaltySummary, type LoyaltySummary } from "@/lib/backend";
import { getAuthToken } from "@/lib/session";

export default function LoyaltyPage() {
  const [summary, setSummary] = useState<LoyaltySummary | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { const token = getAuthToken(); if (!token) { setError("Sign in to view your loyalty credit."); return; } getLoyaltySummary(token).then(setSummary).catch(() => setError("We could not load your loyalty credit right now.")); }, []);
  return <div className="min-h-screen bg-sand-50/60 text-ink-950"><SiteHeader /><main id="content" className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8"><p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-700">WeCure Loyalty</p><h1 className="mt-3 text-4xl font-bold tracking-tight">WeCure Rewards: earn credit on every delivered order.</h1><p className="mt-4 text-sm leading-7 text-ink-900/65">Your account is automatically enrolled. Every account is enrolled automatically and it costs nothing. You earn credit once an order is delivered: 1.5% on orders below K100, 2% from K100 to K499.99, 2.5% from K500 to K999.99, and 2.9% from K1,000.</p><section className="mt-8 rounded-2xl border border-sand-200 bg-white p-6 shadow-sm">{error ? <><p className="text-sm text-ink-900/65">{error}</p><Link href="/auth/login?next=/loyalty" className="btn-primary mt-4">Sign in</Link></> : !summary ? <p className="text-sm text-ink-900/65">Loading your credit…</p> : <><p className="text-sm font-medium text-ink-900/60">Available loyalty credit</p><p className="mt-2 text-4xl font-bold text-brand-700">ZMW {summary.availableCredit.toFixed(2)}</p><h2 className="mt-8 text-lg font-semibold">Earning history</h2>{summary.entries.length ? <ul className="mt-3 divide-y divide-sand-100">{summary.entries.map((entry) => <li key={entry.id} className="flex justify-between gap-4 py-3 text-sm"><span>{entry.orderNumber || "Delivered order"}<span className="block text-ink-900/55">{(entry.rate * 100).toFixed(1)}% on ZMW {entry.orderTotal.toFixed(2)}</span></span><strong className="text-emerald-700">+ ZMW {entry.credit.toFixed(2)}</strong></li>)}</ul> : <p className="mt-3 text-sm text-ink-900/65">Your delivered orders will appear here.</p>}</>}</section></main><SiteFooter /></div>;
}
