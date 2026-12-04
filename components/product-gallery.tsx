"use client";

import { useState } from "react";
import { ProductImage } from "@/components/product-image";
import { cn } from "@/lib/utils";

type ProductGalleryProps = {
  images: string[];
  name: string;
};

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const safeImages = images.length > 0 ? images : [""];
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-sand-200 bg-sand-50 sm:aspect-square lg:aspect-[5/4]">
        <ProductImage src={safeImages[activeIndex]} alt={name} fill priority sizes="(min-width: 1024px) 36rem, 100vw" className="object-contain p-4" />
      </div>
      {safeImages.length > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-none">
          {safeImages.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show image ${index + 1} of ${safeImages.length}`}
              aria-pressed={index === activeIndex}
              className={cn("relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-sand-50 transition", index === activeIndex ? "border-brand-600" : "border-transparent hover:border-sand-300")}
            >
              <ProductImage src={src} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
