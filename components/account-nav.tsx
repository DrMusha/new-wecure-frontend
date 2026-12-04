"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Gift, HeartPulse, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const accountLinks = [
  { href: "/account", label: "Overview", icon: UserRound },
  { href: "/orders", label: "Orders", icon: ClipboardList },
  { href: "/medical-card", label: "Health card", icon: HeartPulse },
  { href: "/loyalty", label: "Rewards", icon: Gift },
];

export function AccountNav() {
  const pathname = usePathname() || "";

  return (
    <nav aria-label="Account" className="-mx-4 overflow-x-auto border-b border-sand-200 px-4 scrollbar-none sm:mx-0 sm:px-0">
      <ul className="flex min-w-max gap-1">
        {accountLinks.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn("inline-flex h-11 items-center gap-2 border-b-2 px-3 text-sm font-medium transition", active ? "border-brand-600 text-brand-700" : "border-transparent text-ink-700 hover:text-ink-950")}
              >
                <Icon className="h-4 w-4" aria-hidden="true" /> {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
