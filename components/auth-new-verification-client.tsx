"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthFormShell } from "@/components/auth-form-shell";
import { AuthMessage } from "@/components/auth-message";
import { submitVerification } from "@/lib/backend";
import { friendlyAuthError } from "@/lib/auth-errors";

export function AuthNewVerificationClient() {
  const router = useRouter();
  const params = useSearchParams();
  const linkToken = params?.get("token") || "";
  const [manualToken, setManualToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const autoTried = useRef(false);
  const value = (linkToken || manualToken).trim();

  async function verify(token: string) {
    setPending(true);
    setError(null);
    try {
      await submitVerification(token);
      router.replace("/auth/login?verified=1");
    } catch (err) {
      setError(friendlyAuthError(err, "This verification link is invalid or has expired. Ask us to send a new one."));
      setPending(false);
    }
  }

  // Opening the link from the email verifies straight away.
  useEffect(() => {
    if (linkToken && !autoTried.current) {
      autoTried.current = true;
      void verify(linkToken);
    }
  }, [linkToken]);

  return (
    <AuthFormShell
      eyebrow="Verification"
      title="Verify your email"
      description={linkToken ? "Checking your verification link…" : "Open the link in your verification email, or paste the code from it below."}
      mode="verify"
    >
      <form className="space-y-5" onSubmit={(event) => { event.preventDefault(); if (value) void verify(value); }}>
        {!linkToken ? (
          <div>
            <label htmlFor="verify-token" className="field-label">Verification code</label>
            <Input id="verify-token" value={manualToken} onChange={(e) => setManualToken(e.target.value)} autoComplete="one-time-code" placeholder="Paste the code from your email" required />
          </div>
        ) : null}
        {error ? <AuthMessage tone="error">{error}</AuthMessage> : null}
        <Button type="submit" disabled={pending || !value}>{pending ? "Verifying…" : "Verify email"}</Button>
      </form>
    </AuthFormShell>
  );
}
