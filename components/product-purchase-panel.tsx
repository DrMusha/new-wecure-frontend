"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, Minus, Plus, ShoppingBag, Zap } from "lucide-react";
import { addToCart } from "@/lib/cart";
import type { Product } from "@/lib/backend";
import { formatPrice } from "@/lib/site";

const MAX_QUANTITY = 20;

export function ProductPurchasePanel({ product }: { product: Product }) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 4000);
    return () => window.clearTimeout(timer);
  }, [added]);

  function add() {
    addToCart(product, quantity);
    setAdded(true);
  }

  function buyNow() {
    addToCart(product, quantity);
    router.push("/bag");
  }

  return (
    <>
      <div className="mt-5 flex items-center gap-3">
        <span className="text-sm font-medium text-ink-950" id="quantity-label">Quantity</span>
        <div className="inline-flex h-11 items-center rounded-full border border-sand-300 bg-white" role="group" aria-labelledby="quantity-label">
          <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} disabled={quantity <= 1} className="flex h-11 w-11 items-center justify-center rounded-l-full text-ink-900 hover:bg-sand-50 disabled:opacity-40" aria-label="Decrease quantity">
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-base font-semibold tabular-nums" aria-live="polite">{quantity}</span>
          <button type="button" onClick={() => setQuantity((value) => Math.min(MAX_QUANTITY, value + 1))} disabled={quantity >= MAX_QUANTITY} className="flex h-11 w-11 items-center justify-center rounded-r-full text-ink-900 hover:bg-sand-50 disabled:opacity-40" aria-label="Increase quantity">
            <Plus className="h-4 w-4" />
          </button>
        </div>
        {quantity > 1 ? <span className="text-sm text-ink-700">{formatPrice(product.price * quantity)}</span> : null}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={add} className={`btn h-12 text-base text-white ${added ? "bg-emerald-600 hover:bg-emerald-700" : "bg-brand-600 hover:bg-brand-700"}`}>
          {added ? <Check className="h-5 w-5" aria-hidden="true" /> : <ShoppingBag className="h-5 w-5" aria-hidden="true" />}
          {added ? "Added to bag" : "Add to bag"}
        </button>
        <button type="button" onClick={buyNow} className="btn h-12 border-2 border-brand-600 bg-white text-base text-brand-700 hover:bg-brand-50">
          <Zap className="h-5 w-5" aria-hidden="true" /> Buy now
        </button>
      </div>
      {added ? (
        <div role="status" className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <span>{quantity} × added to your bag.</span>
          <Link href="/bag" className="shrink-0 font-semibold underline">View bag</Link>
        </div>
      ) : null}

      {/* Sticky bar on phones so the action is always in reach. */}
      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-sand-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-ink-700">{quantity > 1 ? `${quantity} × ` : ""}{product.name}</p>
            <p className="text-base font-semibold text-ink-950">{formatPrice(product.price * quantity)}</p>
          </div>
          {added ? (
            <Link href="/bag" className="btn ml-auto h-11 bg-emerald-600 text-white hover:bg-emerald-700"><Check className="h-4 w-4" /> View bag</Link>
          ) : (
            <button type="button" onClick={add} className="btn-primary ml-auto h-11"><ShoppingBag className="h-4 w-4" aria-hidden="true" /> Add to bag</button>
          )}
        </div>
      </div>
    </>
  );
}
