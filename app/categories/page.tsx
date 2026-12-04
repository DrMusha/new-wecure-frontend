import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { ProductImage } from "@/components/product-image";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { listCategories } from "@/lib/backend";
import { getCategoryIcon } from "@/lib/category-icons";

export const metadata: Metadata = {
  title: "Shop by category",
  description: "Browse WeCure Pharmacy categories: pain relief, cold and flu, vitamins, baby care, diabetes care, first aid and more.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const categories = (await listCategories().catch(() => [])).filter((category) => category?.id);

  return (
    <div className="min-h-screen bg-white text-ink-950">
      <SiteHeader />
      <main id="content" className="container-page py-6 sm:py-8">
        <PageBreadcrumbs items={[{ label: "Categories" }]} />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">Shop by category</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-ink-700 sm:text-base">Pick a category to see its products, or search for a medicine by name.</p>

        {categories.length > 0 ? (
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
            {categories.map((category) => {
              const Icon = getCategoryIcon(category.name);
              return (
                <li key={category.id}>
                  <Link href={`/categories/${category.id}`} className="group flex h-full flex-col rounded-2xl border border-sand-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-[0_20px_40px_-28px_rgba(15,23,42,0.35)] sm:p-5">
                    <span className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-brand-50 text-brand-700">
                      {category.imageUrl ? <ProductImage src={category.imageUrl} alt="" fill sizes="56px" className="object-cover" /> : <Icon className="h-7 w-7" aria-hidden="true" />}
                    </span>
                    <span className="mt-4 text-base font-semibold text-ink-950">{category.name}</span>
                    {category.description ? <span className="mt-1 line-clamp-2 text-sm leading-5 text-ink-700">{category.description}</span> : null}
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-brand-700">
                      Shop now <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-sand-300 p-8 text-center">
            <p className="font-semibold">Categories are being updated.</p>
            <Link href="/products" className="btn-primary mt-4">Browse all products</Link>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
