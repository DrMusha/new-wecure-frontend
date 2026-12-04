import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { ProductSearch } from "@/components/product-search";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { listCategories } from "@/lib/backend";
import { getCategoryIcon } from "@/lib/category-icons";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Search medicines",
  robots: { index: false, follow: true },
};

const popular = ["Paracetamol", "Vitamin C", "Cough syrup", "Antacid", "Test strips", "Baby lotion"];

export default async function SearchPage() {
  const categories = (await listCategories().catch(() => [])).filter((category) => category?.id).slice(0, 8);

  return (
    <div className="min-h-screen bg-white text-ink-950">
      <SiteHeader />
      <main id="content" className="container-page max-w-3xl py-8 sm:py-12">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Search medicines and health products</h1>
        <p className="mt-1 text-sm text-ink-700 sm:text-base">Search by medicine name, brand, or what it&apos;s for.</p>
        <div className="mt-6"><ProductSearch prominent id="search-page-input" /></div>

        <h2 className="mt-8 text-sm font-semibold text-ink-950">Popular searches</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {popular.map((term) => (
            <Link key={term} href={`/products?search=${encodeURIComponent(term)}`} className="rounded-full border border-sand-200 px-3 py-1.5 text-sm font-medium text-ink-800 hover:border-brand-300 hover:text-brand-700">{term}</Link>
          ))}
        </div>

        {categories.length > 0 ? (
          <>
            <h2 className="mt-8 text-sm font-semibold text-ink-950">Browse categories</h2>
            <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {categories.map((category) => {
                const Icon = getCategoryIcon(category.name);
                return (
                  <li key={category.id}>
                    <Link href={`/categories/${category.id}`} className="flex items-center gap-2.5 rounded-xl border border-sand-200 p-3 text-sm font-medium text-ink-900 hover:border-brand-300 hover:bg-brand-50/50">
                      <Icon className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" /> <span className="leading-5">{category.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}

        <div className="mt-10 flex items-start gap-3 rounded-2xl bg-emerald-50 p-4">
          <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <p className="text-sm leading-6 text-ink-900">Can&apos;t find what you need? <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-800 underline">Message a pharmacist on WhatsApp</a> and we&apos;ll help you find it or a suitable alternative.</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
