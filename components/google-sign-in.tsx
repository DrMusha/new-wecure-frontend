"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthMessage } from "@/components/auth-message";
import { loginWithGoogle } from "@/lib/backend";
import { authErrorKind, authHref, friendlyAuthError } from "@/lib/auth-errors";
import { safeInternalPath } from "@/lib/checkout-resume";
import { saveAuthSession } from "@/lib/session";
import { site } from "@/lib/site";

const SCRIPT_URL = "https://accounts.google.com/gsi/client";
let loading: Promise<void> | undefined;

/** Loads Google's sign-in script once per page. */
function loadGoogleSignIn(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = undefined;
      script.remove();
      reject(new Error("Google sign-in could not be loaded."));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** Google's own button. Shows nothing when it isn't set up or can't load, so the email form always works. */
export function GoogleSignIn({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<"idle" | "pending" | "done">("idle");
  const [error, setError] = useState<React.ReactNode>(null);
  const onCredential = useRef<(credential: string) => void>(() => undefined);

  useEffect(() => {
    onCredential.current = async (credential) => {
      if (status !== "idle") return;
      setStatus("pending");
      setError(null);
      try {
        saveAuthSession(await loginWithGoogle(credential));
        setStatus("done");
        // Replace so the phone's Back button doesn't return to the sign-in form.
        router.replace(safeInternalPath(nextPath, "/account"));
        router.refresh();
      } catch (err) {
        const kind = authErrorKind(err);
        if (kind === "conflict") {
          setError(<>That email already has an account. Sign in with your password, or <Link href={authHref("/auth/reset", { next: nextPath })}>reset it</Link>.</>);
        } else if (kind === "network" || kind === "rate_limited") {
          setError(friendlyAuthError(err, ""));
        } else {
          setError("Google sign-in didn't work. Please try again, or use your email and password.");
        }
        setStatus("idle");
      }
    };
  }, [nextPath, router, status]);

  useEffect(() => {
    if (!site.googleClientId) return;
    let cancelled = false;
    loadGoogleSignIn()
      .then(() => {
        const element = button.current;
        if (cancelled || !element) return;
        window.google.accounts.id.initialize({
          client_id: site.googleClientId,
          callback: (response: { credential?: string }) => {
            if (response.credential) onCredential.current(response.credential);
          },
        });
        element.replaceChildren();
        window.google.accounts.id.renderButton(element, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "continue_with",
          // Google allows 200 to 400 pixels. The wrapper is still hidden here, so measure its parent.
          width: Math.min(400, Math.max(200, wrapper.current?.parentElement?.clientWidth ?? 320)),
        });
        setReady(true);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (!site.googleClientId) return null;

  return (
    <div ref={wrapper} className={ready ? "mb-6 space-y-5" : "hidden"}>
      <div className="flex min-h-11 justify-center" aria-busy={status === "pending"}>
        <div ref={button} className={status === "idle" ? undefined : "pointer-events-none opacity-60"} />
      </div>
      {status !== "idle" ? <p role="status" className="text-center text-sm text-ink-700">{status === "done" ? "Signed in. Taking you back…" : "Signing in with Google…"}</p> : null}
      {error ? <AuthMessage tone="error">{error}</AuthMessage> : null}
      <p className="flex items-center gap-3 text-xs text-ink-700 before:h-px before:flex-1 before:bg-sand-200 after:h-px after:flex-1 after:bg-sand-200">or use your email</p>
    </div>
  );
}
