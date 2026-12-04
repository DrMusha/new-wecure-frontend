"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FileUp, LogOut, MessageCircle, Phone } from "lucide-react";
import { accountLinks, isAccountLinkActive } from "@/components/account-nav";
import { site } from "@/lib/site";
import { clearAuthSession, getAuthUser, type AuthUser } from "@/lib/session";
import { cn } from "@/lib/utils";

export function getInitials(user: AuthUser | null) {
  const base = (user?.name || user?.email || "WeCure").trim();
  const parts = base.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return base.slice(0, 2).toUpperCase();
}

export function useSignOut() {
  const router = useRouter();
  return () => {
    clearAuthSession();
    router.replace("/auth/login");
    router.refresh();
  };
}

export function AccountSidebar() {
  const pathname = usePathname() || "";
  const signOut = useSignOut();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => setUser(getAuthUser()), []);

  return (
    <div className="sticky top-24 space-y-4">
      <div className="card overflow-hidden">
        <div className="flex items-center gap-3 border-b border-sand-200 p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white" aria-hidden="true">{getInitials(user)}</span>
          <span className="min-w-0">
            <span className="block truncate font-semibold text-ink-950">{user?.name || "My account"}</span>
            <span className="block truncate text-xs text-ink-700">{user?.email || " "}</span>
          </span>
        </div>
        <nav aria-label="Account" className="p-2">
          <ul className="space-y-0.5">
            {accountLinks.map(({ href, label, icon: Icon, exact }) => {
              const active = isAccountLinkActive(pathname, href, exact);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                      active ? "bg-brand-50 text-brand-700" : "text-ink-800 hover:bg-sand-50 hover:text-ink-950",
                    )}
                  >
                    <Icon className={cn("h-4 w-4", active ? "text-brand-600" : "text-ink-700")} aria-hidden="true" /> {label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link href="/prescription" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-800 transition hover:bg-sand-50 hover:text-ink-950">
                <FileUp className="h-4 w-4 text-ink-700" aria-hidden="true" /> Upload prescription
              </Link>
            </li>
          </ul>
          <div className="mt-2 border-t border-sand-200 pt-2">
            <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-800 transition hover:bg-red-50 hover:text-red-700">
              <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
            </button>
          </div>
        </nav>
      </div>

      <AccountHelpCard />
    </div>
  );
}

export function AccountHelpCard({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-2xl bg-plum-600 p-4 text-white", className)}>
      <p className="font-semibold">Need help with an order?</p>
      <p className="mt-1 text-sm text-plum-100">Our pharmacists are available 24/7.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3 text-sm font-semibold text-plum-700 hover:bg-plum-50">
          <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
        </a>
        <a href={`tel:${site.phone}`} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-white ring-1 ring-inset ring-white/40 hover:bg-white/10">
          <Phone className="h-4 w-4" aria-hidden="true" /> Call
        </a>
      </div>
    </div>
  );
}
