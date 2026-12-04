"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { getProduct, type Order } from "@/lib/backend";
import { addToCart } from "@/lib/cart";
import { cn } from "@/lib/utils";

/** Re-adds an order's items to the bag at today's prices, skipping anything no longer sold. */
export function BuyAgainButton({ order, className, variant = "secondary" }: { order: Order; className?: string; variant?: "primary" | "secondary" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  async function handleClick() {
    const items = order.items || [];
    if (!items.length) return;
    setBusy(true);
    setNote(null);
    const results = await Promise.allSettled(items.map((item) => getProduct(item.productId)));
    let added = 0;
    results.forEach((result, index) => {
      if (result.status === "fulfilled" && result.value && result.value.status !== "archived") {
        addToCart(result.value, items[index].quantity);
        added += 1;
      }
    });
    setBusy(false);
    if (added === 0) {
      setNote("These items are no longer available.");
      return;
    }
    router.push("/bag");
  }

  return (
    <span className="inline-flex flex-col">
      <button type="button" onClick={() => void handleClick()} disabled={busy} className={cn(variant === "primary" ? "btn-primary" : "btn-secondary", className)}>
        <RotateCcw className="h-4 w-4" aria-hidden="true" /> {busy ? "Adding…" : "Buy again"}
      </button>
      {note ? <span role="status" className="mt-1 text-xs text-red-700">{note}</span> : null}
    </span>
  );
}
