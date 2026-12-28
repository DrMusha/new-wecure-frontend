import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { listCategories } from "@/lib/backend";
import { getCategoryIcon } from "@/lib/category-icons";
import { ProductImage } from "@/components/product-image";

export async function CategoryGrid() {
  const categories = await listCategories().catch(() => []);
  const visible = categories.filter((category) => category?.id).slice(0, 8);

  if (visible.length === 0) return null;

  return (
    <section className="container-page py-12 sm:py-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Shop by category</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl">What do you need today?</h2>
        </div>
        <Link href="/categories" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800">
          All categories <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-4">
        {visible.map((category) => {
          const Icon = getCategoryIcon(category.name);
          return (
            <li key={category.id}>
              <Link
                href={`/categories/${category.id}`}
                className="group flex h-full items-center gap-3 rounded-2xl border border-sand-200 bg-white p-3 transition hover:border-brand-300 hover:bg-brand-50/60 sm:p-4"
              >
                <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-white sm:h-14 sm:w-14">
                  {category.imageUrl ? (
                    <ProductImage src={category.imageUrl} alt="" fill sizes="56px" className="object-cover" />
                  ) : (
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block hyphens-auto break-words text-sm font-semibold leading-5 text-ink-950 sm:text-[15px]">{category.name}</span>
                  <span className="mt-0.5 hidden text-xs text-ink-700 sm:block">Shop now</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
