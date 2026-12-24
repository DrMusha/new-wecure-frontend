"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, PasswordInput } from "@/components/ui/input";
import { AuthFormShell } from "@/components/auth-form-shell";
import { AuthMessage } from "@/components/auth-message";
import { GoogleSignIn } from "@/components/google-sign-in";
import { login } from "@/lib/backend";
import { saveAuthSession } from "@/lib/session";
import { site } from "@/lib/site";
import { safeInternalPath } from "@/lib/checkout-resume";
import { authErrorKind, authHref, friendlyAuthError } from "@/lib/auth-errors";

export { friendlyAuthError };

export function AuthLoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeInternalPath(searchParams?.get("next"), "") || undefined;
  const [email, setEmail] = useState(searchParams?.get("email") || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<React.ReactNode>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [pending, setPending] = useState(false);
  const fromCheckout = Boolean(nextPath && (nextPath.startsWith("/bag") || nextPath.startsWith("/checkout")));
  const notice = searchParams?.get("reset") ? "Password updated. Sign in with your new password." : searchParams?.get("verified") ? "Email verified. You can sign in now." : null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const result = await login(email.trim(), password);
      saveAuthSession({ accessToken: result.accessToken, refreshToken: result.refreshToken, user: result.user });
      setSignedIn(true);
      // Replace so the phone's Back button doesn't return to the sign-in form.
      router.replace(safeInternalPath(nextPath, "/account"));
      router.refresh();
    } catch (err) {
      const kind = authErrorKind(err);
      const typed = email.trim();
      if (kind === "not_found") {
        setError(<>We couldn&apos;t find an account for <strong>{typed}</strong>. Check the spelling or <Link href={authHref("/auth/register", { next: nextPath, email: typed })}>create an account</Link>.</>);
      } else if (kind === "unauthorized") {
        setError(<>That password doesn&apos;t match this account. Try again or <Link href={authHref("/auth/reset", { next: nextPath, email: typed })}>reset your password</Link>.</>);
      } else {
        setError(friendlyAuthError(err, "We couldn't sign you in. Check your email and password and try again."));
      }
      setPending(false);
    }
  }

  return (
    <AuthFormShell
      title={fromCheckout ? "Sign in to finish your order" : "Welcome back"}
      description={fromCheckout ? "Your bag is saved. Sign in and we'll take you straight back to it." : "Sign in to track orders, reorder quickly and keep your health card up to date."}
      mode="login"
      nextPath={nextPath}
      email={email.trim() || undefined}
    >
      <GoogleSignIn nextPath={nextPath} />
      <form className="space-y-5" onSubmit={handleSubmit}>
        {notice ? <AuthMessage tone="success">{notice}</AuthMessage> : null}
        <div>
          <label htmlFor="login-email" className="field-label">Email address</label>
          <Input id="login-email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" autoFocus={!email} required />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="field-label">Password</label>
            <Link href={authHref("/auth/reset", { next: nextPath, email: email.trim() })} className="mb-1.5 text-sm font-medium text-brand-700 hover:underline">Forgot password?</Link>
          </div>
          <PasswordInput id="login-password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" autoFocus={Boolean(email)} required />
        </div>
        {error ? <AuthMessage tone="error">{error}</AuthMessage> : null}
        <Button type="submit" disabled={pending || signedIn}>
          {signedIn ? "Signed in. Taking you back…" : pending ? "Signing in…" : "Sign in"}
        </Button>
        <p className="text-center text-sm text-ink-700">
          Used {site.googleClientId ? "GitHub" : "Google or GitHub"} to sign in before? <Link href={authHref("/auth/reset", { next: nextPath, email: email.trim() })} className="font-medium text-brand-700 hover:underline">Set a password</Link> with the same email to keep your account.
        </p>
        <p className="flex items-center justify-center gap-1.5 text-xs text-ink-700"><Lock className="h-3.5 w-3.5" aria-hidden="true" /> Secure, encrypted sign-in</p>
      </form>
    </AuthFormShell>
  );
}
