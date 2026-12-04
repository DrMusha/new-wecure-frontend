import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandMarkProps = {
  href?: string;
  compact?: boolean;
  className?: string;
};

export function BrandMark({ href = "/", compact = false, className }: BrandMarkProps) {
  const content = (
    <span className={cn("inline-flex items-center", className)}>
      <Image
        src="/assets/wecure-logo-wide.png"
        alt="WeCure Pharmacy"
        width={720}
        height={189}
        priority
        className={cn("w-auto object-contain", compact ? "h-8 sm:h-10" : "h-10 sm:h-12")}
      />
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link href={href} aria-label="WeCure Pharmacy home" className="inline-flex shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100">
      {content}
    </Link>
  );
}
