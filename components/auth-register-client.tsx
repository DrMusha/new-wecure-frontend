"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, PasswordInput } from "@/components/ui/input";
import { AuthFormShell } from "@/components/auth-form-shell";
import { AuthMessage } from "@/components/auth-message";
import { GoogleSignIn } from "@/components/google-sign-in";
import { register } from "@/lib/backend";
import { saveAuthSession } from "@/lib/session";
import { safeInternalPath } from "@/lib/checkout-resume";
import { authErrorKind, authHref, friendlyAuthError } from "@/lib/auth-errors";
import { cn } from "@/lib/utils";

const MIN_PASSWORD = 8;

export function AuthRegisterClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeInternalPath(searchParams?.get("next"), "") || undefined;
  const [name, setName] = useState("");
  const [email, setEmail] = useState(searchParams?.get("email") || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<React.ReactNode>(null);
  const [created, setCreated] = useState(false);
  const [pending, setPending] = useState(false);
  const longEnough = password.length >= MIN_PASSWORD;
  const fromCheckout = Boolean(nextPath && (nextPath.startsWith("/bag") || nextPath.startsWith("/checkout")));

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!longEnough) {
      setError(`Use at least ${MIN_PASSWORD} characters for your password.`);
      return;
    }
    setPending(true);
    setError(null);
    const typed = email.trim();
    try {
      const result = await register({ name: name.trim(), email: typed, password });
      if (!result.accessToken) {
        setError(<>Your account was created. <Link href={authHref("/auth/login", { next: nextPath, email: typed })}>Sign in</Link> to continue.</>);
        setPending(false);
        return;
      }
      saveAuthSession(result);
      setCreated(true);
      router.replace(safeInternalPath(nextPath, "/account"));
      router.refresh();
    } catch (err) {
      const kind = authErrorKind(err);
      if (kind === "conflict") {
        setError(<>There&apos;s already an account for <strong>{typed}</strong>. <Link href={authHref("/auth/login", { next: nextPath, email: typed })}>Sign in</Link> or <Link href={authHref("/auth/reset", { next: nextPath, email: typed })}>reset your password</Link>.</>);
      } else {
        setError(friendlyAuthError(err, "We couldn't create your account. Check your name, email and password and try again."));
      }
      setPending(false);
    }
  }

  return (
    <AuthFormShell
      title={fromCheckout ? "Create an account to finish your order" : "Create your free account"}
      description={fromCheckout ? "It takes less than a minute. Your bag is saved." : "Order in minutes, track deliveries, and earn rewards on every delivered order."}
      mode="register"
      nextPath={nextPath}
      email={email.trim() || undefined}
    >
      <GoogleSignIn nextPath={nextPath} />
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="register-name" className="field-label">Full name</label>
          <Input id="register-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" autoCapitalize="words" placeholder="e.g. Chanda Mwila" required />
        </div>
        <div>
          <label htmlFor="register-email" className="field-label">Email address</label>
          <Input id="register-email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" aria-describedby="email-hint" required />
          <p id="email-hint" className="mt-1.5 text-xs text-ink-700">We&apos;ll send order updates and receipts here.</p>
        </div>
        <div>
          <label htmlFor="register-password" className="field-label">Create a password</label>
          <PasswordInput id="register-password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={MIN_PASSWORD} aria-describedby="password-hint" required />
          <p id="password-hint" className={cn("mt-1.5 flex items-center gap-1.5 text-xs", longEnough ? "text-emerald-700" : "text-ink-700")}>
            <Check className="h-3.5 w-3.5" aria-hidden="true" /> At least {MIN_PASSWORD} characters
          </p>
        </div>
        {error ? <AuthMessage tone="error">{error}</AuthMessage> : null}
        <Button type="submit" disabled={pending || created}>
          {created ? "Account created. Taking you in…" : pending ? "Creating your account…" : "Create account"}
        </Button>
        <p className="text-center text-xs leading-5 text-ink-700">
          By creating an account you agree to our <Link href="/terms" className="underline">Terms of service</Link> and <Link href="/privacy" className="underline">Privacy policy</Link>.
        </p>
        <p className="flex items-center justify-center gap-1.5 text-xs text-ink-700"><Lock className="h-3.5 w-3.5" aria-hidden="true" /> Your information is encrypted and never sold.</p>
      </form>
    </AuthFormShell>
  );
}
