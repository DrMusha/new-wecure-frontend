"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { rememberVisit } from "@/lib/navigation";

/**
 * Site-wide navigation behaviour:
 * - new pages always open at the top, while Back/Forward keep the browser's saved scroll position;
 * - a thin progress bar shows while the next page loads, so taps never feel ignored;
 * - remembers the last shop listing so product pages can offer "Back to results".
 */
export function NavigationManager() {
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const search = searchParams?.toString() || "";
  const url = `${pathname}${search ? `?${search}` : ""}`;

  const poppedRef = useRef(false);
  const previousUrlRef = useRef<string | null>(null);
  const [progress, setProgress] = useState<"idle" | "loading" | "done">("idle");
  const timerRef = useRef<number | null>(null);

  // Back/Forward: let the browser restore scroll.
  useEffect(() => {
    const onPop = () => { poppedRef.current = true; };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Start the progress bar when an internal link is followed or a GET form is submitted.
  useEffect(() => {
    const start = () => {
      setProgress("loading");
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setProgress("idle"), 12000);
    };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      const next = new URL(anchor.href, window.location.href);
      if (next.origin !== window.location.origin) return;
      if (next.pathname === window.location.pathname && next.search === window.location.search) return;
      start();
    };
    const onSubmit = (event: SubmitEvent) => {
      const form = event.target as HTMLFormElement | null;
      if (form && (form.method || "get").toLowerCase() === "get" && form.action && new URL(form.action, window.location.href).origin === window.location.origin) start();
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, []);

  // A new URL has rendered.
  useEffect(() => {
    if (!poppedRef.current && previousUrlRef.current !== null && !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
    poppedRef.current = false;
    rememberVisit(url, previousUrlRef.current);
    previousUrlRef.current = url;

    setProgress((value) => (value === "loading" ? "done" : value));
    const reset = window.setTimeout(() => setProgress((value) => (value === "done" ? "idle" : value)), 350);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    return () => window.clearTimeout(reset);
  }, [url]);

  if (progress === "idle") return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]" role="progressbar" aria-label="Loading page" aria-busy={progress === "loading"}>
      <div className={progress === "loading" ? "nav-progress-loading h-full bg-plum-500" : "h-full w-full bg-plum-500 opacity-0 transition-opacity duration-300"} />
    </div>
  );
}
