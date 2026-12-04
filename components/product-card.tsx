import Link from "next/link";
import { FileText } from "lucide-react";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductImage } from "@/components/product-image";
import type { Product } from "@/lib/backend";
import { formatPrice } from "@/lib/site";

type ProductCardProps = {
  product: Product;
  categoryName?: string;
  priority?: boolean;
};

export function ProductCard({ product, categoryName, priority = false }: ProductCardProps) {
  const hasPromotion = Boolean(product.originalPrice && product.originalPrice > product.price);
  const discount = hasPromotion ? Math.round((1 - product.price / product.originalPrice!) * 100) : 0;

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white transition duration-200 hover:border-brand-200 hover:shadow-[0_20px_40px_-28px_rgba(15,23,42,0.35)]">
      <Link href={`/products/${product.id}`} className="relative block aspect-square overflow-hidden bg-sand-50" tabIndex={-1} aria-hidden="true">
        <ProductImage
          src={product.images?.[0]}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1280px) 18rem, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover object-center transition duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-2 top-2 flex flex-wrap items-start justify-between gap-1">
          {hasPromotion ? (
            <span className="rounded-md bg-plum-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">
              {product.promotionLabel || `-${discount}%`}
            </span>
          ) : <span />}
          {product.isPrescription ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-white/95 px-1.5 py-0.5 text-[11px] font-semibold text-plum-700 ring-1 ring-plum-200">
              <FileText className="h-3 w-3" aria-hidden="true" /> Rx
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4">
        {categoryName ? <p className="truncate text-xs text-ink-700">{categoryName}</p> : null}
        <h3 className="mt-0.5 line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-5 text-ink-950 sm:text-[15px]">
          <Link href={`/products/${product.id}`} className="after:absolute after:inset-0 after:content-[''] hover:text-brand-700">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 min-h-[1rem] truncate text-xs text-ink-700">{product.packSize}</p>
        {product.isPrescription ? <p className="mt-1 text-[11px] font-medium text-plum-600">Prescription required</p> : null}

        <div className="mt-auto pt-3">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <p className="text-base font-semibold text-ink-950 sm:text-lg">{formatPrice(product.price)}</p>
            {hasPromotion ? <p className="text-xs text-ink-700 line-through">{formatPrice(product.originalPrice)}</p> : null}
          </div>
          <AddToCartButton
            product={product}
            compact
            ariaLabel={`Add ${product.name} to bag`}
            className="relative z-10 mt-2.5 h-10 w-full px-3 py-0 text-sm"
          />
        </div>
      </div>
    </article>
  );
}

export function LoadingProductCard() {
  return (
    <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white">
      <div className="aspect-square w-full animate-pulse bg-sand-100" />
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="h-4 w-5/6 animate-pulse rounded bg-sand-100" />
        <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-sand-100" />
        <div className="mt-4 h-5 w-20 animate-pulse rounded bg-sand-100" />
        <div className="mt-3 h-10 w-full animate-pulse rounded-full bg-sand-100" />
      </div>
    </div>
  );
}
