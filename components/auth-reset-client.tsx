"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthFormShell } from "@/components/auth-form-shell";
import { AuthMessage } from "@/components/auth-message";
import { requestPasswordReset, verifyPasswordResetOtp } from "@/lib/backend";
import { safeInternalPath } from "@/lib/checkout-resume";
import { authErrorKind, authHref, friendlyAuthError } from "@/lib/auth-errors";

export const RESET_TOKEN_STORAGE_KEY = "wecure-reset-token";
export const RESET_EMAIL_STORAGE_KEY = "wecure-reset-email";
const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;

export function AuthResetClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeInternalPath(searchParams?.get("next"), "") || undefined;
  const [email, setEmail] = useState(searchParams?.get("email") || "");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [error, setError] = useState<React.ReactNode>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  async function sendCode() {
    const typed = email.trim();
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      await requestPasswordReset(typed);
      if (codeSent) setNotice("We sent a new code. Use the most recent email.");
      setCodeSent(true);
      setCode("");
      setResendIn(RESEND_SECONDS);
    } catch (err) {
      if (authErrorKind(err) === "not_found") {
        setError(<>We couldn&apos;t find an account for <strong>{typed}</strong>. Check the spelling or <Link href={authHref("/auth/register", { next: nextPath, email: typed })}>create an account</Link>.</>);
      } else {
        setError(friendlyAuthError(err, "We couldn't send a reset code. Please try again."));
      }
    } finally {
      setPending(false);
    }
  }

  async function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (code.length !== CODE_LENGTH) {
      setError(`Enter the ${CODE_LENGTH}-digit code from the email.`);
      return;
    }
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      const result = await verifyPasswordResetOtp(email.trim(), code);
      window.sessionStorage.setItem(RESET_TOKEN_STORAGE_KEY, result.token);
      window.sessionStorage.setItem(RESET_EMAIL_STORAGE_KEY, email.trim());
      router.push(authHref("/auth/new-password", { next: nextPath }));
    } catch (err) {
      const kind = authErrorKind(err);
      setError(kind === "invalid" || kind === "not_found" || kind === "unauthorized"
        ? "That code is wrong or has expired. Check the latest email or send a new code."
        : friendlyAuthError(err, "We couldn't check that code. Please try again."));
      setPending(false);
    }
  }

  if (!codeSent) {
    return (
      <AuthFormShell
        eyebrow="Forgot password"
        title="Reset your password"
        description="Enter the email you use for WeCure and we'll send you a 6-digit code."
        mode="reset"
        nextPath={nextPath}
        email={email.trim() || undefined}
      >
        <form className="space-y-5" onSubmit={(event) => { event.preventDefault(); void sendCode(); }}>
          <div>
            <label htmlFor="reset-email" className="field-label">Email address</label>
            <Input id="reset-email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" autoFocus required />
          </div>
          {error ? <AuthMessage tone="error">{error}</AuthMessage> : null}
          <Button type="submit" disabled={pending}>{pending ? "Sending code…" : "Send reset code"}</Button>
        </form>
      </AuthFormShell>
    );
  }

  return (
    <AuthFormShell
      eyebrow="Forgot password"
      title="Check your email"
      description={<>We sent a 6-digit code to <strong className="font-semibold text-ink-950">{email.trim()}</strong>. It expires in 10 minutes.</>}
      mode="reset"
      nextPath={nextPath}
      email={email.trim()}
    >
      <form className="space-y-5" onSubmit={verifyCode}>
        <div>
          <label htmlFor="reset-code" className="field-label">Reset code</label>
          <Input
            id="reset-code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH))}
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={CODE_LENGTH}
            placeholder="••••••"
            autoFocus
            className="h-14 text-center font-mono text-2xl tracking-[0.5em] sm:text-2xl"
            required
          />
          <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-700"><MailCheck className="h-3.5 w-3.5" aria-hidden="true" /> Can&apos;t see it? Check your spam or promotions folder.</p>
        </div>
        {notice ? <AuthMessage tone="success">{notice}</AuthMessage> : null}
        {error ? <AuthMessage tone="error">{error}</AuthMessage> : null}
        <Button type="submit" disabled={pending || code.length !== CODE_LENGTH}>{pending ? "Checking…" : "Continue"}</Button>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <button type="button" onClick={() => void sendCode()} disabled={pending || resendIn > 0} className="font-semibold text-brand-700 hover:underline disabled:cursor-not-allowed disabled:text-ink-700/60 disabled:no-underline">
            {resendIn > 0 ? `Send a new code in ${resendIn}s` : "Send a new code"}
          </button>
          <button type="button" onClick={() => { setCodeSent(false); setCode(""); setError(null); setNotice(null); }} className="font-medium text-ink-700 hover:text-ink-950">
            Use a different email
          </button>
        </div>
      </form>
    </AuthFormShell>
  );
}
