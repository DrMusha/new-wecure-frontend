import Link from "next/link";
import { FileText } from "lucide-react";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductImage } from "@/components/product-image";
import type { Product } from "@/lib/backend";
import { formatPrice } from "@/lib/site";
import { cn } from "@/lib/utils";

type ProductCardProps = {
  product: Product;
  categoryName?: string;
  priority?: boolean;
  className?: string;
};

export function discountPercent(product: Product) {
  if (!product.originalPrice || product.originalPrice <= product.price) return 0;
  return Math.round((1 - product.price / product.originalPrice) * 100);
}

export function ProductCard({ product, categoryName, priority = false, className }: ProductCardProps) {
  const discount = discountPercent(product);

  return (
    <article className={cn("group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white transition duration-200 hover:border-brand-200 hover:shadow-[0_20px_40px_-28px_rgba(15,23,42,0.35)]", className)}>
      <div className="relative aspect-[4/3] overflow-hidden bg-sand-50 sm:aspect-square">
        <ProductImage
          src={product.images?.[0]}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1280px) 16rem, (min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw"
          className="object-contain p-3 transition duration-300 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-2 top-2 flex items-start justify-between gap-1">
          {discount > 0 ? (
            <span className="rounded-md bg-plum-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">{product.promotionLabel || `−${discount}%`}</span>
          ) : <span />}
          {product.isPrescription ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-white/95 px-1.5 py-0.5 text-[11px] font-semibold text-plum-700 ring-1 ring-plum-200" title="Prescription required">
              <FileText className="h-3 w-3" aria-hidden="true" /> Rx
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-3.5">
        {categoryName ? <p className="truncate text-[11px] font-medium uppercase tracking-[0.06em] text-ink-700">{categoryName}</p> : null}
        <h3 className="mt-0.5 line-clamp-2 text-sm font-medium leading-5 text-ink-950">
          <Link href={`/products/${product.id}`} className="after:absolute after:inset-0 after:content-[''] hover:text-brand-700 focus-visible:outline-none">
            {product.name}
          </Link>
        </h3>
        {product.packSize ? <p className="mt-0.5 truncate text-xs text-ink-700">{product.packSize}</p> : null}
        {product.isPrescription ? <p className="sr-only">Prescription required</p> : null}

        <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
          <div className="min-w-0">
            {discount > 0 ? <p className="text-[11px] text-ink-700 line-through">{formatPrice(product.originalPrice)}</p> : null}
            <p className={cn("text-[15px] font-semibold leading-tight sm:text-base", discount > 0 ? "text-plum-600" : "text-ink-950")}>{formatPrice(product.price)}</p>
          </div>
          <AddToCartButton product={product} variant="quick" className="relative z-10" />
        </div>
      </div>
    </article>
  );
}

export function LoadingProductCard() {
  return (
    <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white">
      <div className="aspect-[4/3] w-full animate-pulse bg-sand-100 sm:aspect-square" />
      <div className="flex flex-1 flex-col p-3">
        <div className="h-4 w-5/6 animate-pulse rounded bg-sand-100" />
        <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-sand-100" />
        <div className="mt-4 flex items-end justify-between">
          <div className="h-5 w-20 animate-pulse rounded bg-sand-100" />
          <div className="h-10 w-10 animate-pulse rounded-full bg-sand-100" />
        </div>
      </div>
    </div>
  );
}
