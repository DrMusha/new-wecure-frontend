"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

const options = [
  { value: "", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams?.get("sort") || "";

  function change(value: string) {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    params.delete("page");
    if (value) params.set("sort", value);
    else params.delete("sort");
    const query = params.toString();
    router.push(`${pathname}${query ? `?${query}` : ""}`);
  }

  return (
    <label className="inline-flex items-center gap-2 text-sm text-ink-700">
      <span className="hidden sm:inline">Sort by</span>
      <select
        value={current}
        onChange={(event) => change(event.target.value)}
        className="h-10 rounded-full border border-sand-300 bg-white pl-3 pr-8 text-sm font-medium text-ink-950 outline-none focus-visible:outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
        aria-label="Sort products"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}
