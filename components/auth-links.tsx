import Link from "next/link";

type AuthLinksProps = {
  mode: "login" | "register" | "reset" | "password" | "verify";
  nextPath?: string;
};

export function AuthLinks({ mode, nextPath }: AuthLinksProps) {
  const suffix = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
  return (
    <div className="mt-8 border-t border-sand-200 pt-6 text-center text-sm text-ink-700">
      {mode === "login" ? (
        <p>New to WeCure? <Link className="font-semibold text-brand-700 hover:underline" href={`/auth/register${suffix}`}>Create a free account</Link></p>
      ) : mode === "register" ? (
        <p>Already have an account? <Link className="font-semibold text-brand-700 hover:underline" href={`/auth/login${suffix}`}>Sign in</Link></p>
      ) : (
        <p>Remembered it? <Link className="font-semibold text-brand-700 hover:underline" href={`/auth/login${suffix}`}>Back to sign in</Link></p>
      )}
      <p className="mt-3 text-xs">Need help? Call <a href="tel:+260771230217" className="font-medium text-ink-900">+260 771 230 217</a> or <Link href="/contact" className="font-medium text-ink-900 underline">contact us</Link>.</p>
    </div>
  );
}
