import Link from "next/link";

type AuthLinksProps = {
  mode: "login" | "register" | "reset" | "password" | "verify";
  nextPath?: string;
};

export function AuthLinks({ mode, nextPath }: AuthLinksProps) {
  const registerHref = nextPath ? `/auth/register?next=${encodeURIComponent(nextPath)}` : "/auth/register";
  return (
    <div className="mt-6 flex flex-wrap gap-3 text-sm text-ink-900/60">
      {mode !== "login" ? <Link className="hover:text-brand-600" href="/auth/login">Login</Link> : null}
      {mode !== "register" ? <Link className="hover:text-brand-600" href={registerHref}>Register</Link> : null}
      {mode !== "reset" ? <Link className="hover:text-brand-600" href="/auth/reset">Reset password</Link> : null}
      {mode !== "verify" ? <Link className="hover:text-brand-600" href="/auth/new-verification">Verify email</Link> : null}
    </div>
  );
}
