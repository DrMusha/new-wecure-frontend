"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addToCart } from "@/lib/cart";
import type { Product } from "@/lib/backend";
import { cn } from "@/lib/utils";

type AddToCartButtonProps = {
  product: Product;
  className?: string;
  compact?: boolean;
  /** "quick" is the small round button used on product cards. */
  variant?: "default" | "quick";
  ariaLabel?: string;
};

export function AddToCartButton({ product, className, compact = false, variant = "default", ariaLabel }: AddToCartButtonProps) {
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 3000);
    return () => window.clearTimeout(timer);
  }, [added]);

  function handleAdd() {
    addToCart(product, 1);
    setAdded(true);
  }

  const toast = added ? (
    <div role="status" className="fixed inset-x-4 bottom-20 z-[70] mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-ink-950 px-4 py-3 text-sm text-white shadow-2xl md:bottom-6">
      <span className="min-w-0 truncate"><span className="font-semibold">Added to bag.</span> {product.name}</span>
      <Link href="/bag" className="shrink-0 rounded-full bg-white px-3 py-1.5 font-semibold text-ink-950 hover:bg-brand-50">View bag</Link>
    </div>
  ) : null;

  if (variant === "quick") {
    return (
      <>
        <button
          type="button"
          onClick={handleAdd}
          aria-label={ariaLabel || `Add ${product.name} to bag`}
          className={cn(
            "inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full text-sm font-semibold text-white shadow-sm transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100",
            "w-10 sm:w-auto sm:px-4",
            added ? "bg-emerald-600 hover:bg-emerald-700" : "bg-brand-600 hover:bg-brand-700",
            className,
          )}
        >
          {added ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4 sm:hidden" aria-hidden="true" />}
          <ShoppingBag className={cn("hidden h-4 w-4", !added && "sm:block")} aria-hidden="true" />
          <span className="hidden sm:inline">{added ? "Added" : "Add"}</span>
        </button>
        {toast}
      </>
    );
  }

  return (
    <>
      <Button type="button" onClick={handleAdd} aria-label={ariaLabel} className={cn("gap-2 rounded-full", added && "bg-emerald-600 hover:bg-emerald-700", className)}>
        {added ? <Check className="h-4 w-4 shrink-0" /> : <ShoppingBag className="h-4 w-4 shrink-0" />}
        {added ? (compact ? "Added" : "Added to bag") : "Add to bag"}
      </Button>
      {toast}
    </>
  );
}
