"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, ClipboardList, Gift, HeartPulse, LogOut, MapPin, ShieldCheck, UserRound } from "lucide-react";
import { clearAuthSession, getAuthUser, type AuthUser } from "@/lib/session";

export function AuthStatus() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const pathname = usePathname() || "/";
  const [loginHref, setLoginHref] = useState("/auth/login");

  useEffect(() => {
    setUser(getAuthUser());
  }, []);

  // Bring the visitor back to the page they were on after signing in.
  useEffect(() => {
    const current = `${window.location.pathname}${window.location.search}`;
    setLoginHref(pathname === "/" || pathname.startsWith("/auth") ? "/auth/login" : `/auth/login?next=${encodeURIComponent(current)}`);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function close(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function handleLogout() {
    clearAuthSession();
    setUser(null);
    setOpen(false);
    router.push("/auth/login");
    router.refresh();
  }

  if (!user) {
    return (
      <Link
        href={loginHref}
        className="inline-flex h-10 items-center gap-2 rounded-full px-2.5 text-sm font-medium text-ink-900 transition hover:bg-sand-100 sm:px-3"
      >
        <UserRound className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">Sign in</span>
      </Link>
    );
  }

  const firstName = (user.name || user.email || "Account").split(/[\s@]/)[0];
  const isAdmin = user.role === "ADMIN" || user.role === "SUPER_ADMIN";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-10 items-center gap-2 rounded-full px-1.5 text-sm font-medium text-ink-900 transition hover:bg-sand-100 sm:pl-1.5 sm:pr-3"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold uppercase text-white">{firstName.charAt(0)}</span>
        <span className="hidden max-w-[8rem] truncate sm:inline">Hi, {firstName}</span>
        <ChevronDown className="hidden h-4 w-4 text-ink-700 sm:block" aria-hidden="true" />
      </button>
      {open ? (
        <div role="menu" className="absolute right-0 z-[60] mt-2 w-60 rounded-2xl border border-sand-200 bg-white p-1.5 shadow-xl">
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold text-ink-950">{user.name || "Your account"}</p>
            {user.email ? <p className="truncate text-xs text-ink-700">{user.email}</p> : null}
          </div>
          <div className="my-1 h-px bg-sand-100" />
          <MenuLink href="/account" icon={UserRound} label="My account" onClick={() => setOpen(false)} />
          <MenuLink href="/orders" icon={ClipboardList} label="My orders" onClick={() => setOpen(false)} />
          <MenuLink href="/medical-card" icon={HeartPulse} label="Health card" onClick={() => setOpen(false)} />
          <MenuLink href="/loyalty" icon={Gift} label="Rewards" onClick={() => setOpen(false)} />
          <MenuLink href="/account/profile" icon={MapPin} label="Profile & address" onClick={() => setOpen(false)} />
          {isAdmin ? <MenuLink href="/admin/payments" icon={ShieldCheck} label="Admin" onClick={() => setOpen(false)} /> : null}
          <div className="my-1 h-px bg-sand-100" />
          <button type="button" role="menuitem" onClick={handleLogout} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-800 hover:bg-sand-50">
            <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}

function MenuLink({ href, icon: Icon, label, onClick }: { href: string; icon: typeof UserRound; label: string; onClick: () => void }) {
  return (
    <Link href={href} role="menuitem" onClick={onClick} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-800 hover:bg-brand-50 hover:text-brand-700">
      <Icon className="h-4 w-4" aria-hidden="true" /> {label}
    </Link>
  );
}
