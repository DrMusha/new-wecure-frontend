"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Gift, HeartPulse, LayoutDashboard, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export const accountLinks = [
  { href: "/account", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/orders", label: "Orders", icon: ClipboardList },
  { href: "/medical-card", label: "Health card", icon: HeartPulse },
  { href: "/loyalty", label: "Rewards", icon: Gift },
  { href: "/account/profile", label: "Profile & address", icon: MapPin },
];

export function isAccountLinkActive(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

/** Phone and tablet account tabs. Desktop uses the sidebar instead. */
export function AccountNav() {
  const pathname = usePathname() || "";

  return (
    <nav aria-label="Account" className="-mx-4 overflow-x-auto px-4 scrollbar-none sm:-mx-6 sm:px-6 lg:hidden">
      <ul className="flex min-w-max gap-2">
        {accountLinks.map(({ href, label, icon: Icon, exact }) => {
          const active = isAccountLinkActive(pathname, href, exact);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium ring-1 ring-inset transition",
                  active ? "bg-brand-600 text-white ring-brand-600" : "bg-white text-ink-800 ring-sand-200 hover:text-brand-700 hover:ring-brand-200",
                )}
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
