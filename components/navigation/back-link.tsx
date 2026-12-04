"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { canGoBackInApp, getLastListing, getPreviousUrl } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type BackLinkProps = {
  /** Where to go when there is no earlier page on this site (e.g. the visitor arrived from Google). */
  fallbackHref: string;
  label: string;
  className?: string;
};

/** Goes back like the browser's Back button when the visitor came from this site, otherwise links to `fallbackHref`. */
export function BackLink({ fallbackHref, label, className }: BackLinkProps) {
  const router = useRouter();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (canGoBackInApp()) {
      event.preventDefault();
      router.back();
    }
  }

  return (
    <Link href={fallbackHref} onClick={handleClick} className={cn(backClass, className)}>
      <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {label}
    </Link>
  );
}

/** "Back to results" on product pages: returns to the exact shop list (filters, page and scroll) the visitor came from. */
export function BackToResults({ className }: { className?: string }) {
  const router = useRouter();
  const [listing, setListing] = useState<string | null>(null);
  const [cameFromListing, setCameFromListing] = useState(false);

  useEffect(() => {
    const last = getLastListing();
    setListing(last);
    setCameFromListing(Boolean(last && getPreviousUrl() === last && canGoBackInApp()));
  }, []);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (cameFromListing) {
      event.preventDefault();
      router.back();
    }
  }

  const isSearch = listing?.includes("search=");
  return (
    <Link href={listing || "/products"} onClick={handleClick} className={cn(backClass, className)}>
      <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {listing ? (isSearch ? "Back to search results" : "Back to results") : "Back to shop"}
    </Link>
  );
}

const backClass = "inline-flex h-9 items-center gap-1.5 rounded-full pr-3 text-sm font-semibold text-brand-700 transition hover:text-brand-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100";
