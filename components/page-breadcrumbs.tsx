import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type PageBreadcrumbsProps = {
  items: BreadcrumbItem[];
  className?: string;
};

export function PageBreadcrumbs({ items, className }: PageBreadcrumbsProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className={cn("min-w-0 text-sm", className)}>
      <ol className="flex min-w-0 flex-wrap items-center gap-1.5 text-ink-700">
        <li>
          <Link href="/" className="hover:text-brand-700">Home</Link>
        </li>
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-ink-700/60" aria-hidden="true" />
            {item.href ? (
              <Link href={item.href} className="hover:text-brand-700">{item.label}</Link>
            ) : (
              <span aria-current="page" className="max-w-[16rem] truncate font-medium text-ink-950">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
