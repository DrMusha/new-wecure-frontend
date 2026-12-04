import Link from "next/link";
import { SearchX } from "lucide-react";
import { ProductSearch } from "@/components/product-search";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/lib/site";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white text-ink-950">
      <SiteHeader />
      <main id="content" className="container-page flex max-w-xl flex-col items-center py-16 text-center sm:py-24">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-700"><SearchX className="h-7 w-7" aria-hidden="true" /></span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">We couldn&apos;t find that page</h1>
        <p className="mt-2 text-ink-700">The link may be old or the product may no longer be available. Try searching instead.</p>
        <div className="mt-6 w-full text-left"><ProductSearch id="not-found-search" /></div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">Go to home page</Link>
          <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-secondary">Ask a pharmacist</a>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
