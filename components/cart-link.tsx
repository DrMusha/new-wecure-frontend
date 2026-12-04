"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { getCart } from "@/lib/cart";
import { formatPrice } from "@/lib/site";

export function CartLink() {
  const [count, setCount] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const update = () => {
      const cart = getCart();
      setCount(cart.reduce((sum, item) => sum + item.quantity, 0));
      setTotal(cart.reduce((sum, item) => sum + item.quantity * item.price, 0));
    };
    update();
    window.addEventListener("storage", update);
    window.addEventListener("cart-updated", update);
    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener("cart-updated", update);
    };
  }, []);

  return (
    <Link
      href="/bag"
      aria-label={`Bag${count > 0 ? `, ${count} item${count === 1 ? "" : "s"}` : ", empty"}`}
      className="relative inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 sm:px-4"
    >
      <ShoppingBag className="h-[18px] w-[18px]" aria-hidden="true" />
      <span className="hidden sm:inline">{count > 0 ? formatPrice(total) : "Bag"}</span>
      {count > 0 ? (
        <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-plum-600 px-1 text-[10px] font-bold leading-none text-white">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Link>
  );
}
