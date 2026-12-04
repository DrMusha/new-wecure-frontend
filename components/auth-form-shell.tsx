import Link from "next/link";
import { type ReactNode } from "react";
import { BadgeCheck, ClipboardList, Gift, HeartPulse, Lock, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { authHref } from "@/lib/auth-errors";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "register" | "reset" | "password" | "verify";

type AuthFormShellProps = {
  eyebrow?: string;
  title: string;
  description: ReactNode;
  children: ReactNode;
  mode: AuthMode;
  /** Page to return to after signing in, kept when switching between sign in and sign up. */
  nextPath?: string;
  /** Email already typed, carried across when switching tabs. */
  email?: string;
};

const benefits = [
  { icon: ClipboardList, title: "Track every order", text: "See payment, preparation and delivery as it happens." },
  { icon: MapPin, title: "Faster checkout", text: "Your delivery address and phone are saved for next time." },
  { icon: HeartPulse, title: "Health card", text: "Allergies and medication our pharmacists can check against." },
  { icon: Gift, title: "Rewards", text: "Earn credit on every delivered order." },
];

const trust = [
  { icon: BadgeCheck, label: "Licensed pharmacy" },
  { icon: Lock, label: "Private and encrypted" },
  { icon: ShieldCheck, label: "We never see your PIN" },
];

export function AuthFormShell({ eyebrow, title, description, children, mode, nextPath, email }: AuthFormShellProps) {
  const isEntry = mode === "login" || mode === "register";

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50/80 via-white to-white">
      <SiteHeader />
      <main id="content" className="container-page grid grid-cols-1 gap-10 pb-28 pt-5 sm:pt-12 md:pb-16 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:items-start lg:gap-14">
        <div className="mx-auto w-full max-w-md lg:mx-0 lg:max-w-none">
          <div className="rounded-3xl bg-white p-5 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.45)] ring-1 ring-sand-200 sm:p-8">
            {isEntry ? <AuthTabs mode={mode} nextPath={nextPath} email={email} /> : null}
            {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
            <h1 className={cn("text-2xl font-semibold tracking-tight text-ink-950 sm:text-[1.75rem]", eyebrow && "mt-1", isEntry && "mt-6")}>{title}</h1>
            <div className="mt-2 text-sm leading-6 text-ink-700 sm:text-base">{description}</div>
            <div className="mt-6 [&_button[type=submit]]:h-12 [&_button[type=submit]]:w-full [&_button[type=submit]]:text-base">{children}</div>
            {!isEntry ? (
              <p className="mt-6 border-t border-sand-200 pt-5 text-center text-sm text-ink-700">
                Remembered your password? <Link className="font-semibold text-brand-700 hover:underline" href={authHref("/auth/login", { next: nextPath, email })}>Sign in</Link>
              </p>
            ) : null}
          </div>

          <p className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-ink-700">
            <span>Need help?</span>
            <a href={`tel:${site.phone}`} className="inline-flex items-center gap-1.5 font-medium text-ink-900 hover:text-brand-700"><Phone className="h-4 w-4 text-brand-600" aria-hidden="true" /> {site.phoneDisplay}</a>
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-ink-900 hover:text-emerald-700"><MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" /> WhatsApp</a>
          </p>
        </div>

        <aside className="hidden overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 p-10 text-white lg:block">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-100">Your WeCure account</p>
          <p className="mt-2 max-w-md text-2xl font-semibold leading-snug">Everything for your family&apos;s medicines, in one place.</p>
          <ul className="mt-8 grid gap-6 xl:grid-cols-2">
            {benefits.map(({ icon: Icon, title: itemTitle, text }) => (
              <li key={itemTitle} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <span>
                  <span className="block font-semibold">{itemTitle}</span>
                  <span className="mt-0.5 block text-sm leading-6 text-brand-100">{text}</span>
                </span>
              </li>
            ))}
          </ul>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 pt-6 text-sm text-brand-50">
            {trust.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-2"><Icon className="h-4 w-4" aria-hidden="true" /> {label}</li>
            ))}
          </ul>
        </aside>
      </main>
    </div>
  );
}

function AuthTabs({ mode, nextPath, email }: { mode: "login" | "register"; nextPath?: string; email?: string }) {
  const tabs = [
    { id: "login", label: "Sign in", href: authHref("/auth/login", { next: nextPath, email }) },
    { id: "register", label: "Create account", href: authHref("/auth/register", { next: nextPath, email }) },
  ] as const;
  return (
    <nav aria-label="Sign in or create an account" className="grid grid-cols-2 rounded-full bg-sand-100 p-1">
      {tabs.map((tab) => {
        const active = tab.id === mode;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            replace
            scroll={false}
            aria-current={active ? "page" : undefined}
            className={cn("flex h-10 items-center justify-center rounded-full text-sm font-semibold transition", active ? "bg-white text-ink-950 shadow-sm ring-1 ring-sand-200" : "text-ink-700 hover:text-brand-700")}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
