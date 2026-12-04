import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { listCategories, listProducts } from "@/lib/backend";
import { LoadingProductCard, ProductCard } from "@/components/product-card";

export function FeaturedProducts() {
  return (
    <section className="container-page py-12 sm:py-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Popular right now</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl">Everyday essentials</h2>
        </div>
        <Link href="/products" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800">
          Shop all <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <Suspense fallback={<LoadingRows />}>
        <FeaturedProductsList />
      </Suspense>
    </section>
  );
}

async function FeaturedProductsList() {
  const [products, categories] = await Promise.all([
    listProducts({ status: "published", featured: true, limit: 8 }).catch(() => []),
    listCategories().catch(() => []),
  ]);
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));

  if (products.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-dashed border-sand-300 px-6 py-10 text-center">
        <p className="font-semibold text-ink-950">Our featured picks are being updated.</p>
        <Link href="/products" className="btn-primary mt-4">Browse all products</Link>
      </div>
    );
  }

  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} categoryName={product.categoryId ? categoryNames.get(product.categoryId) : undefined} />
      ))}
    </div>
  );
}

function LoadingRows() {
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => <LoadingProductCard key={index} />)}
    </div>
  );
}
