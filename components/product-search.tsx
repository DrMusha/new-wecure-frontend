"use client";

import { FormEvent, KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, Search, X } from "lucide-react";
import { getProductSuggestions, type ProductSuggestion } from "@/lib/backend";
import { whatsappProductRequest } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/components/product-image";

type ProductSearchProps = {
  defaultValue?: string;
  compact?: boolean;
  id?: string;
  prominent?: boolean;
  className?: string;
};

const MIN_SEARCH_LENGTH = 2;

export function ProductSearch({ defaultValue = "", compact = false, id = "product-search", prominent = false, className }: ProductSearchProps) {
  const [query, setQuery] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<ProductSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLFormElement>(null);
  const listboxId = useId();

  useEffect(() => {
    setQuery(defaultValue);
  }, [defaultValue]);

  useEffect(() => {
    const term = query.trim();
    if (term.length < MIN_SEARCH_LENGTH) {
      setSuggestions([]);
      setLoading(false);
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    let current = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const results = await getProductSuggestions(term, 8);
        if (current) {
          setSuggestions(results);
          setIsOpen(true);
          setActiveIndex(-1);
        }
      } catch {
        if (current) setSuggestions([]);
      } finally {
        if (current) setLoading(false);
      }
    }, 180);

    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    function closeWhenOutside(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setIsOpen(false);
    }
    document.addEventListener("pointerdown", closeWhenOutside);
    return () => document.removeEventListener("pointerdown", closeWhenOutside);
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    if (!query.trim()) event.preventDefault();
    setIsOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const count = suggestions.length;
    if (event.key === "Escape") { setIsOpen(false); setActiveIndex(-1); return; }
    if (!isOpen || count === 0) return;
    if (event.key === "ArrowDown") { event.preventDefault(); setActiveIndex((index) => (index + 1) % count); }
    if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex((index) => (index <= 0 ? count - 1 : index - 1)); }
    if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      window.location.assign(`/products/${suggestions[activeIndex].id}`);
    }
  }

  return (
    <form ref={rootRef} action="/products" onSubmit={submit} className={cn("relative", className)}>
      <label htmlFor={id} className="sr-only">Search medicines and products</label>
      <div className={cn("flex items-center border transition focus-within:border-brand-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-100", compact ? "h-11 rounded-full border-sand-200 bg-sand-50 px-1.5" : "rounded-full border-sand-300 bg-white p-1.5 shadow-sm", prominent && "p-2 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.45)]")}>
        <Search className={cn("ml-2 shrink-0 text-brand-600", prominent ? "h-5 w-5 sm:ml-3" : "h-4 w-4")} aria-hidden="true" />
        <input
          id={id}
          name="search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => query.trim().length >= MIN_SEARCH_LENGTH && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? `${listboxId}-${activeIndex}` : undefined}
          placeholder={compact ? "Search medicines, brands, health needs" : "Search for medicines, vitamins, baby care…"}
          autoComplete="off"
          className={compact ? "min-w-0 flex-1 bg-transparent px-2 py-1.5 text-[15px] outline-none focus-visible:outline-none placeholder:text-ink-900/45 [&::-webkit-search-cancel-button]:hidden" : prominent ? "min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base outline-none focus-visible:outline-none placeholder:text-ink-900/45 sm:px-4 sm:text-lg [&::-webkit-search-cancel-button]:hidden" : "min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base outline-none focus-visible:outline-none placeholder:text-ink-900/45 [&::-webkit-search-cancel-button]:hidden"}
        />
        {query ? (
          <button type="button" onClick={() => { setQuery(""); setIsOpen(false); }} className="rounded-full p-1 text-ink-900/45 hover:bg-sand-100" aria-label="Clear search">
            <X className="h-4 w-4" />
          </button>
        ) : null}
        {!compact ? <button type="submit" className={cn("rounded-full bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700", prominent ? "px-6 py-3" : "px-5 py-2.5")}>Search</button> : null}
      </div>
      {isOpen && query.trim().length >= MIN_SEARCH_LENGTH ? (
        <div id={listboxId} role="listbox" aria-label="Product suggestions" className="absolute z-[60] mt-2 max-h-80 w-full overflow-y-auto rounded-2xl border border-ink-900/10 bg-white p-1.5 shadow-xl">
          {loading ? <p className="px-3 py-3 text-sm text-ink-900/55">Finding products…</p> : null}
          {!loading && suggestions.length === 0 ? (
            <div className="px-3 py-3">
              <div className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                <p className="text-sm leading-5 text-ink-800">This product might not be on our website but could be available in store. Contact us directly on WhatsApp to ask for it.</p>
              </div>
              <a href={whatsappProductRequest(query.trim())} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"><MessageCircle className="h-4 w-4" aria-hidden="true" /> Ask on WhatsApp</a>
            </div>
          ) : null}
          {!loading && suggestions.map((product, index) => (
            <Link key={product.id} id={`${listboxId}-${index}`} role="option" aria-selected={activeIndex === index} href={`/products/${product.id}`} onClick={() => setIsOpen(false)} className={cn("flex items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-sm font-medium text-ink-900 hover:bg-brand-50 hover:text-brand-700", activeIndex === index && "bg-brand-50 text-brand-700")}>
              <span className="flex min-w-0 items-center gap-3">
                <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-sand-50"><ProductImage src={product.images?.[0]} alt="" fill sizes="36px" className="object-cover" /></span>
                <span className="truncate">{product.name}</span>
              </span>
              <span className="shrink-0 text-xs text-ink-900/50">View</span>
            </Link>
          ))}
          {!loading && query.trim() ? <button type="submit" className="w-full rounded-xl px-3 py-3 text-left text-sm font-semibold text-brand-700 hover:bg-brand-50">See all results for “{query.trim()}”</button> : null}
        </div>
      ) : null}
    </form>
  );
}
