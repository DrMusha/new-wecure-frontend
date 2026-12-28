import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { listCategories, listProducts, type Product } from "@/lib/backend";
import { discountPercent, LoadingProductCard, ProductCard } from "@/components/product-card";

const PER_SECTION = 12;

type SectionProps = { eyebrow: string; title: string; href: string; products: Product[]; categoryNames: Map<string, string> };

/** The product sections staff fill in Admin → Front page. Empty ones stay hidden. */
export function FeaturedProducts() {
  return (
    <Suspense fallback={<section className="container-page py-12 sm:py-16"><LoadingRows /></section>}>
      <FrontPageSections />
    </Suspense>
  );
}

async function FrontPageSections() {
  const [offers, fastMovers, essentials, categories] = await Promise.all([
    // Discounts are checked below, so ask for more than fit in case some have ended.
    listProducts({ status: "published", offers: true, limit: 50 }).catch(() => []),
    listProducts({ status: "published", fastMover: true, limit: PER_SECTION }).catch(() => []),
    listProducts({ status: "published", featured: true, limit: PER_SECTION }).catch(() => []),
    listCategories().catch(() => []),
  ]);
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const sections = [
    { eyebrow: "Save today", title: "PROMOTIONS AND DISCOUNTS", href: "/products", products: offers.filter((product) => discountPercent(product) > 0).slice(0, PER_SECTION) },
    { eyebrow: "Popular right now", title: "Fast movers", href: "/products", products: fastMovers },
    { eyebrow: "For every home", title: "Everyday essentials", href: "/products?featured=true", products: essentials },
  ].filter((section) => section.products.length > 0);

  if (sections.length === 0) {
    return (
      <section className="container-page py-12 sm:py-16">
        <div className="rounded-2xl border border-dashed border-sand-300 px-6 py-10 text-center">
          <p className="font-semibold text-ink-950">Our featured picks are being updated.</p>
          <Link href="/products" className="btn-primary mt-4">Browse all products</Link>
        </div>
      </section>
    );
  }

  return sections.map((section) => <ProductSection key={section.title} {...section} categoryNames={categoryNames} />);
}

function ProductSection({ eyebrow, title, href, products, categoryNames }: SectionProps) {
  return (
    <section className="container-page py-8 first:pt-12 sm:py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl">{title}</h2>
        </div>
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800">
          Shop all <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} categoryName={product.categoryId ? categoryNames.get(product.categoryId) : undefined} />
        ))}
      </div>
    </section>
  );
}

function LoadingRows() {
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => <LoadingProductCard key={index} />)}
    </div>
  );
}
