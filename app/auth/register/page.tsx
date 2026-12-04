"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, PasswordInput } from "@/components/ui/input";
import { AuthFormShell } from "@/components/auth-form-shell";
import { AuthMessage } from "@/components/auth-message";
import { friendlyAuthError } from "@/components/auth-login-client";
import { register } from "@/lib/backend";
import { saveAuthSession } from "@/lib/session";
import { safeInternalPath } from "@/lib/checkout-resume";
import { SiteHeader } from "@/components/site-header";
import { cn } from "@/lib/utils";

const MIN_PASSWORD = 8;

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const longEnough = password.length >= MIN_PASSWORD;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!longEnough) {
      setError(`Use at least ${MIN_PASSWORD} characters for your password.`);
      return;
    }
    setPending(true);
    setError(null);
    setMessage(null);
    try {
      const result = await register({ name: name.trim(), email: email.trim(), password });
      if (!result.accessToken) {
        throw new Error("Your account was created, but we could not sign you in automatically. Please sign in.");
      }
      saveAuthSession(result);
      const nextPath = safeInternalPath(new URLSearchParams(window.location.search).get("next"), "/account");
      setMessage(nextPath.startsWith("/bag") || nextPath.startsWith("/checkout") ? "Account created. Taking you back to your order…" : "Account created. Welcome to WeCure!");
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(friendlyAuthError(err, "We couldn't create your account. Please check your details and try again."));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <AuthFormShell
        title="Create your free account"
        description="Order in minutes, track deliveries, and earn rewards on every delivered order."
        mode="register"
      >
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="register-name" className="field-label">Full name</label>
            <Input id="register-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="e.g. Chanda Mwila" required />
          </div>
          <div>
            <label htmlFor="register-email" className="field-label">Email address</label>
            <Input id="register-email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" required />
            <p className="mt-1.5 text-xs text-ink-700">We&apos;ll send order updates and receipts here.</p>
          </div>
          <div>
            <label htmlFor="register-password" className="field-label">Create a password</label>
            <PasswordInput id="register-password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={MIN_PASSWORD} aria-describedby="password-hint" required />
            <p id="password-hint" className={cn("mt-1.5 flex items-center gap-1.5 text-xs", longEnough ? "text-emerald-700" : "text-ink-700")}>
              <Check className="h-3.5 w-3.5" aria-hidden="true" /> At least {MIN_PASSWORD} characters
            </p>
          </div>
          {error ? <AuthMessage tone="error">{error}</AuthMessage> : null}
          {message ? <AuthMessage tone="success">{message}</AuthMessage> : null}
          <Button type="submit" disabled={pending}>
            {pending ? "Creating your account…" : "Create account"}
          </Button>
          <p className="text-center text-xs leading-5 text-ink-700">
            By creating an account you agree to our <Link href="/terms" className="underline">Terms of service</Link> and <Link href="/privacy" className="underline">Privacy policy</Link>.
          </p>
          <p className="flex items-center justify-center gap-1.5 text-xs text-ink-700"><Lock className="h-3.5 w-3.5" aria-hidden="true" /> Your information is encrypted and never sold.</p>
        </form>
      </AuthFormShell>
    </div>
  );
}
