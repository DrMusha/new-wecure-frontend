"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/input";
import { AuthFormShell } from "@/components/auth-form-shell";
import { AuthMessage } from "@/components/auth-message";
import { RESET_EMAIL_STORAGE_KEY, RESET_TOKEN_STORAGE_KEY } from "@/components/auth-reset-client";
import { submitNewPassword } from "@/lib/backend";
import { safeInternalPath } from "@/lib/checkout-resume";
import { authErrorKind, authHref, friendlyAuthError } from "@/lib/auth-errors";
import { cn } from "@/lib/utils";

const MIN_PASSWORD = 8;

export function AuthNewPasswordClient() {
  const router = useRouter();
  const params = useSearchParams();
  const queryToken = params?.get("token") || "";
  const nextPath = safeInternalPath(params?.get("next"), "") || undefined;
  const [token, setToken] = useState(queryToken);
  const [ready, setReady] = useState(Boolean(queryToken));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<React.ReactNode>(null);
  const [pending, setPending] = useState(false);
  const longEnough = password.length >= MIN_PASSWORD;
  const matches = confirmPassword.length > 0 && confirmPassword === password;

  useEffect(() => {
    if (!queryToken) setToken(window.sessionStorage.getItem(RESET_TOKEN_STORAGE_KEY) || "");
    setEmail(window.sessionStorage.getItem(RESET_EMAIL_STORAGE_KEY) || "");
    setReady(true);
  }, [queryToken]);

  const restartHref = authHref("/auth/reset", { next: nextPath, email });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!longEnough) { setError(`Use at least ${MIN_PASSWORD} characters for your password.`); return; }
    if (!matches) { setError("The two passwords don't match."); return; }
    setPending(true);
    setError(null);
    try {
      await submitNewPassword(token, password);
      window.sessionStorage.removeItem(RESET_TOKEN_STORAGE_KEY);
      window.sessionStorage.removeItem(RESET_EMAIL_STORAGE_KEY);
      router.replace(authHref("/auth/login", { reset: "1", email, next: nextPath }));
    } catch (err) {
      const kind = authErrorKind(err);
      setError(kind === "invalid" || kind === "not_found"
        ? <>This reset has expired. <Link href={restartHref}>Start again</Link> to get a new code.</>
        : friendlyAuthError(err, "We couldn't save your new password. Please try again."));
      setPending(false);
    }
  }

  return (
    <AuthFormShell
      eyebrow="Forgot password"
      title="Choose a new password"
      description={email ? <>Create a new password for <strong className="font-semibold text-ink-950">{email}</strong>.</> : "Create a new password for your account."}
      mode="password"
      nextPath={nextPath}
      email={email || undefined}
    >
      {ready && !token ? (
        <div className="space-y-5">
          <AuthMessage tone="neutral">This page needs a reset code first. Codes expire after 10 minutes.</AuthMessage>
          <Link href={restartHref} className="btn-primary h-12 w-full text-base">Get a reset code</Link>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="new-password" className="field-label">New password</label>
            <PasswordInput id="new-password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={MIN_PASSWORD} aria-describedby="new-password-hint" autoFocus required />
            <p id="new-password-hint" className={cn("mt-1.5 flex items-center gap-1.5 text-xs", longEnough ? "text-emerald-700" : "text-ink-700")}>
              <Check className="h-3.5 w-3.5" aria-hidden="true" /> At least {MIN_PASSWORD} characters
            </p>
          </div>
          <div>
            <label htmlFor="confirm-password" className="field-label">Type it again</label>
            <PasswordInput id="confirm-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" aria-describedby="confirm-password-hint" required />
            {confirmPassword ? (
              <p id="confirm-password-hint" className={cn("mt-1.5 flex items-center gap-1.5 text-xs", matches ? "text-emerald-700" : "text-red-700")}>
                {matches ? <><Check className="h-3.5 w-3.5" aria-hidden="true" /> Passwords match</> : "Passwords don't match yet"}
              </p>
            ) : null}
          </div>
          {error ? <AuthMessage tone="error">{error}</AuthMessage> : null}
          <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save new password"}</Button>
        </form>
      )}
    </AuthFormShell>
  );
}
