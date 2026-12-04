"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { site } from "@/lib/site";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-semibold text-ink-950">Something went wrong on our side</h1>
      <p className="mt-2 text-ink-700">Please try again. If it keeps happening, call us on {site.phoneDisplay} and we&apos;ll help you place your order.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn-primary"><RotateCcw className="h-4 w-4" aria-hidden="true" /> Try again</button>
        <Link href="/" className="btn-secondary">Go to home page</Link>
      </div>
    </main>
  );
}
