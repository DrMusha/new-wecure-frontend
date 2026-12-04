"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, PasswordInput } from "@/components/ui/input";
import { AuthFormShell } from "@/components/auth-form-shell";
import { AuthMessage } from "@/components/auth-message";
import { SiteHeader } from "@/components/site-header";
import { login } from "@/lib/backend";
import { saveAuthSession } from "@/lib/session";
import { safeInternalPath } from "@/lib/checkout-resume";

export function AuthLoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setMessage(null);
    try {
      const result = await login(email, password);
      saveAuthSession({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        user: result.user,
      });
      setMessage("Signed in successfully.");
      const nextPath = searchParams?.get("next");
      router.push(safeInternalPath(nextPath, "/account"));
      router.refresh();
    } catch (err) {
      setError(friendlyAuthError(err, "We couldn't sign you in. Check your email and password and try again."));
    } finally {
      setPending(false);
    }
  }

  const nextPath = safeInternalPath(searchParams?.get("next"), "") || undefined;
  const fromCheckout = Boolean(nextPath && (nextPath.startsWith("/bag") || nextPath.startsWith("/checkout")));

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <AuthFormShell
        title="Sign in to WeCure"
        description={fromCheckout ? "Sign in to finish your order. Your bag is saved." : "Track orders, reorder quickly and keep your health card up to date."}
        mode="login"
        nextPath={nextPath}
      >
        <form className="space-y-5" onSubmit={handleSubmit} noValidate={false}>
          <div>
            <label htmlFor="login-email" className="field-label">Email address</label>
            <Input id="login-email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" required />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="field-label">Password</label>
              <Link href="/auth/reset" className="mb-1.5 text-sm font-medium text-brand-700 hover:underline">Forgot password?</Link>
            </div>
            <PasswordInput id="login-password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </div>
          {error ? <AuthMessage tone="error">{error}</AuthMessage> : null}
          {message ? <AuthMessage tone="success">{message}</AuthMessage> : null}
          <Button type="submit" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </Button>
          <p className="flex items-center justify-center gap-1.5 text-xs text-ink-700"><Lock className="h-3.5 w-3.5" aria-hidden="true" /> Secure, encrypted sign-in</p>
        </form>
      </AuthFormShell>
    </div>
  );
}

export function friendlyAuthError(err: unknown, fallback: string) {
  const message = err instanceof Error ? err.message : "";
  if (!message || /^Request failed with/i.test(message) || /failed to fetch|network/i.test(message)) {
    return /failed to fetch|network/i.test(message) ? "We couldn't reach WeCure. Check your internet connection and try again." : fallback;
  }
  return message;
}
