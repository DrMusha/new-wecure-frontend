"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type FilterGroup = {
  title: string;
  options: { label: string; href: string; active: boolean }[];
};

/** "Filter & sort" button and bottom sheet for phones and tablets. Every option is a plain link, so filters work without JavaScript too. */
export function MobileFilters({ groups, activeCount, resultCount, clearHref }: { groups: FilterGroup[]; activeCount: number; resultCount: number; clearHref: string }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-sand-300 bg-white px-4 text-sm font-semibold text-ink-950 hover:border-brand-300 lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filter &amp; sort
        {activeCount > 0 ? <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-xs text-white">{activeCount}</span> : null}
      </button>

      {open && typeof document !== "undefined" ? createPortal(
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-labelledby="filter-sheet-title">
          <button type="button" className="absolute inset-0 bg-ink-950/40" aria-label="Close filters" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col rounded-t-3xl bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-sand-200 px-5 py-4">
              <h2 id="filter-sheet-title" className="text-lg font-semibold text-ink-950">Filter &amp; sort</h2>
              <button ref={closeRef} type="button" onClick={() => setOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-sand-100" aria-label="Close">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              {groups.map((group) => (
                <section key={group.title} aria-label={group.title}>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-700">{group.title}</h3>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {group.options.map((option) => (
                      <li key={option.label}>
                        <Link
                          href={option.href}
                          onClick={() => setOpen(false)}
                          aria-current={option.active ? "true" : undefined}
                          className={cn(
                            "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition",
                            option.active ? "border-brand-600 bg-brand-50 text-brand-800" : "border-sand-300 text-ink-800 hover:border-brand-300",
                          )}
                        >
                          {option.active ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
                          {option.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <div className="flex gap-3 border-t border-sand-200 px-5 py-4">
              {activeCount > 0 ? <Link href={clearHref} onClick={() => setOpen(false)} className="btn-secondary flex-1">Clear all</Link> : null}
              <button type="button" onClick={() => setOpen(false)} className="btn-primary flex-1">Show {resultCount} {resultCount === 1 ? "product" : "products"}</button>
            </div>
          </div>
        </div>,
        document.body,
      ) : null}
    </>
  );
}
