"use client";

import Link from "next/link";
import { Home, LayoutGrid, ShoppingBag, UserRound, FileUp } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/categories", label: "Categories", icon: LayoutGrid },
  { href: "/prescription", label: "Prescription", icon: FileUp },
  { href: "/bag", label: "Bag", icon: ShoppingBag },
  { href: "/account", label: "Account", icon: UserRound },
];

export function MobileNavigation() {
  const pathname = usePathname() || "/";
  if (pathname.startsWith("/checkout")) return null;

  return (
    <nav aria-label="Quick navigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-sand-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : item.href === "/account" ? ["/account", "/orders", "/medical-card", "/loyalty"].some((path) => pathname.startsWith(path)) : item.href === "/categories" ? ["/categories", "/products"].some((path) => pathname.startsWith(path)) : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition", active ? "text-brand-700" : "text-ink-700 hover:text-brand-700")}>
              <Icon className={cn("h-5 w-5", active && "stroke-[2.4]")} aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
