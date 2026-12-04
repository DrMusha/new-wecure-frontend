import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight, FileText, SearchX, X } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { SortSelect } from "@/components/catalog/sort-select";
import { listCategories, listProductsPage, type Category } from "@/lib/backend";
import { getCategoryIcon } from "@/lib/category-icons";
import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

export const CATALOG_PAGE_SIZE = 12;

export type CatalogParams = {
  page: number;
  search: string;
  categoryId: string;
  sort: string;
  prescription: string;
};

type ProductCatalogProps = {
  params: CatalogParams;
  /** Base path used for filter links (e.g. /products or /categories/123). */
  basePath: string;
  /** When rendered on a category page the category list links to category pages instead. */
  lockedCategory?: Category | null;
  title: string;
  description?: string;
  breadcrumbs: React.ReactNode;
};

function buildHref(basePath: string, params: Partial<CatalogParams>) {
  const query = new URLSearchParams();
  if (params.page && params.page > 1) query.set("page", String(params.page));
  if (params.search) query.set("search", params.search);
  if (params.categoryId) query.set("categoryId", params.categoryId);
  if (params.sort) query.set("sort", params.sort);
  if (params.prescription) query.set("prescription", params.prescription);
  const value = query.toString();
  return `${basePath}${value ? `?${value}` : ""}`;
}

function visiblePages(current: number, total: number) {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  return [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
}

export async function ProductCatalog({ params, basePath, lockedCategory, title, description, breadcrumbs }: ProductCatalogProps) {
  const categoryId = lockedCategory?.id || params.categoryId;
  const [productPage, categories] = await Promise.all([
    listProductsPage({
      status: "published",
      search: params.search,
      categoryId,
      sort: params.sort,
      prescription: params.prescription,
      page: params.page,
      pageSize: CATALOG_PAGE_SIZE,
    }).catch(() => ({ items: [], page: params.page, pageSize: CATALOG_PAGE_SIZE, total: 0, totalPages: 1 })),
    listCategories().catch(() => []),
  ]);

  const validCategories = categories.filter((category) => category?.id);
  const categoryNames = new Map(validCategories.map((category) => [category.id, category.name]));
  const products = productPage.items.filter(Boolean);
  const totalPages = Math.max(1, productPage.totalPages || 1);
  const activePage = Math.min(Math.max(1, productPage.page || params.page), totalPages);
  const startItem = productPage.total === 0 ? 0 : (activePage - 1) * CATALOG_PAGE_SIZE + 1;
  const endItem = Math.min(activePage * CATALOG_PAGE_SIZE, productPage.total);
  const filtered = Boolean(params.search || params.categoryId || params.sort || params.prescription);
  const linkParams = { ...params, page: 1 };

  const categoryHref = (id: string) =>
    lockedCategory ? `/categories/${id}` : buildHref(basePath, { ...linkParams, categoryId: id });
  const allHref = lockedCategory ? "/products" : buildHref(basePath, { ...linkParams, categoryId: "" });

  return (
    <div className="container-page py-6 sm:py-8">
      {breadcrumbs}

      <div className="mt-4 flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl">{title}</h1>
        {description ? <p className="max-w-2xl text-sm leading-6 text-ink-700 sm:text-base">{description}</p> : null}
      </div>

      {/* Mobile category rail */}
      <nav aria-label="Categories" className="-mx-4 mt-4 overflow-x-auto px-4 pb-1 scrollbar-none lg:hidden">
        <ul className="flex w-max gap-2">
          <li><Link href={allHref} className={chip(!categoryId)}>All</Link></li>
          {validCategories.map((category) => (
            <li key={category.id}><Link href={categoryHref(category.id)} className={chip(categoryId === category.id)}>{category.name}</Link></li>
          ))}
        </ul>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[15rem_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-36 space-y-6">
            <div>
              <h2 className="text-sm font-semibold text-ink-950">Categories</h2>
              <ul className="mt-2 space-y-0.5">
                <li>
                  <Link href={allHref} className={sideLink(!categoryId)}>All products</Link>
                </li>
                {validCategories.map((category) => {
                  const Icon = getCategoryIcon(category.name);
                  return (
                    <li key={category.id}>
                      <Link href={categoryHref(category.id)} className={sideLink(categoryId === category.id)}>
                        <Icon className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
                        <span className="truncate">{category.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="border-t border-sand-200 pt-5">
              <h2 className="text-sm font-semibold text-ink-950">Product type</h2>
              <Link
                href={buildHref(basePath, { ...linkParams, categoryId: lockedCategory ? "" : params.categoryId, prescription: params.prescription === "true" ? "" : "true" })}
                className="mt-2 flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-ink-800 hover:bg-sand-50"
              >
                <span className={cn("flex h-4 w-4 items-center justify-center rounded border", params.prescription === "true" ? "border-brand-600 bg-brand-600 text-white" : "border-sand-300")}>
                  {params.prescription === "true" ? <span className="text-[10px] leading-none">✓</span> : null}
                </span>
                Prescription medicines only
              </Link>
            </div>
            <div className="rounded-2xl bg-brand-50 p-4">
              <p className="text-sm font-semibold text-ink-950">Can&apos;t find something?</p>
              <p className="mt-1 text-xs leading-5 text-ink-700">Our pharmacists can source it or suggest an alternative.</p>
              <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex text-sm font-semibold text-brand-700 hover:text-brand-800">Ask on WhatsApp →</a>
            </div>
          </div>
        </aside>

        <section aria-label="Products" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 pb-4">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <p className="text-sm text-ink-700">
                <span className="font-semibold text-ink-950">{productPage.total}</span> {productPage.total === 1 ? "product" : "products"}
                {params.search ? <> for <span className="font-semibold text-ink-950">&ldquo;{params.search}&rdquo;</span></> : null}
              </p>
              {params.search ? <FilterChip href={buildHref(basePath, { ...linkParams, search: "" })} label={`“${params.search}”`} /> : null}
              {params.prescription === "true" ? <FilterChip href={buildHref(basePath, { ...linkParams, prescription: "" })} label="Prescription only" /> : null}
              {filtered && !lockedCategory ? <Link href={basePath} className="text-sm font-medium text-brand-700 hover:underline">Clear all</Link> : null}
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={buildHref(basePath, { ...linkParams, prescription: params.prescription === "true" ? "" : "true" })}
                className={cn("inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-medium lg:hidden", params.prescription === "true" ? "border-brand-600 bg-brand-50 text-brand-700" : "border-sand-300 text-ink-800")}
              >
                <FileText className="h-4 w-4" aria-hidden="true" /> Rx only
              </Link>
              <Suspense fallback={null}><SortSelect /></Suspense>
            </div>
          </div>

          {products.length > 0 ? (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                {products.map((product, index) => (
                  <ProductCard
                    key={product.id || `product-${index}`}
                    product={product}
                    priority={index < 4}
                    categoryName={product.categoryId ? categoryNames.get(product.categoryId) : undefined}
                  />
                ))}
              </div>

              {totalPages > 1 ? (
                <nav aria-label="Pagination" className="mt-10 flex flex-col items-center gap-3">
                  <div className="flex items-center gap-1">
                    {activePage > 1 ? (
                      <Link href={buildHref(basePath, { ...params, page: activePage - 1 })} className="inline-flex h-10 items-center gap-1 rounded-full px-3 text-sm font-medium text-ink-800 hover:bg-sand-100" aria-label="Previous page">
                        <ChevronLeft className="h-4 w-4" /> <span className="hidden sm:inline">Previous</span>
                      </Link>
                    ) : null}
                    {visiblePages(activePage, totalPages).map((page, index, pages) => (
                      <span key={page} className="flex items-center gap-1">
                        {index > 0 && page - pages[index - 1] > 1 ? <span className="px-1 text-ink-700">…</span> : null}
                        <Link
                          aria-current={page === activePage ? "page" : undefined}
                          href={buildHref(basePath, { ...params, page })}
                          className={cn("inline-flex h-10 min-w-10 items-center justify-center rounded-full px-2 text-sm font-semibold", page === activePage ? "bg-brand-600 text-white" : "text-ink-800 hover:bg-sand-100")}
                        >
                          {page}
                        </Link>
                      </span>
                    ))}
                    {activePage < totalPages ? (
                      <Link href={buildHref(basePath, { ...params, page: activePage + 1 })} className="inline-flex h-10 items-center gap-1 rounded-full px-3 text-sm font-medium text-ink-800 hover:bg-sand-100" aria-label="Next page">
                        <span className="hidden sm:inline">Next</span> <ChevronRight className="h-4 w-4" />
                      </Link>
                    ) : null}
                  </div>
                  <p className="text-xs text-ink-700">Showing {startItem}–{endItem} of {productPage.total}</p>
                </nav>
              ) : null}
            </>
          ) : (
            <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-sand-300 px-6 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sand-100 text-ink-700"><SearchX className="h-6 w-6" aria-hidden="true" /></span>
              <h2 className="mt-4 text-lg font-semibold text-ink-950">{params.search ? `We couldn't find "${params.search}"` : "No products here yet"}</h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-ink-700">Check the spelling, try a brand or generic name, or ask our pharmacists. We can often source items that aren&apos;t listed online.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href="/products" className="btn-primary">Browse all products</Link>
                <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-secondary">Ask a pharmacist</a>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function chip(active: boolean) {
  return cn(
    "inline-flex h-9 items-center whitespace-nowrap rounded-full border px-3.5 text-sm font-medium transition",
    active ? "border-brand-600 bg-brand-600 text-white" : "border-sand-200 bg-white text-ink-800 hover:border-brand-300",
  );
}

function sideLink(active: boolean) {
  return cn(
    "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition",
    active ? "bg-brand-50 font-semibold text-brand-700" : "text-ink-800 hover:bg-sand-50 hover:text-ink-950",
  );
}

function FilterChip({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 rounded-full bg-sand-100 px-2.5 py-1 text-xs font-medium text-ink-900 hover:bg-sand-200" aria-label={`Remove filter ${label}`}>
      {label} <X className="h-3 w-3" aria-hidden="true" />
    </Link>
  );
}

export function readCatalogParams(raw: Record<string, string | string[] | undefined> | undefined): CatalogParams {
  const get = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() || "";
  const page = Number.parseInt(get(raw?.page), 10);
  return {
    page: Number.isFinite(page) && page > 0 ? page : 1,
    search: get(raw?.search),
    categoryId: get(raw?.categoryId),
    sort: get(raw?.sort),
    prescription: get(raw?.prescription),
  };
}
