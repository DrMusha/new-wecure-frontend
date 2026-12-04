"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

export const PRODUCT_PLACEHOLDER = "/assets/product-placeholder.svg";

type ProductImageProps = Omit<ImageProps, "src"> & { src?: string | null };

/** next/image with a branded fallback for missing or broken product photos. */
export function ProductImage({ src, alt, className, ...props }: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const usable = src && !failed ? src : PRODUCT_PLACEHOLDER;
  const isPlaceholder = usable === PRODUCT_PLACEHOLDER;

  return (
    <Image
      {...props}
      src={usable}
      alt={alt}
      unoptimized={isPlaceholder || props.unoptimized}
      onError={() => setFailed(true)}
      className={isPlaceholder ? `${className ?? ""} !object-contain` : className}
    />
  );
}
