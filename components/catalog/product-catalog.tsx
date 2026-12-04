import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, FileUp, MessageCircle, Search, SearchX, ShieldCheck, Sparkles, Truck, X } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { SortSelect } from "@/components/catalog/sort-select";
import { MobileFilters, type FilterGroup } from "@/components/catalog/mobile-filters";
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
  /** "true" = prescription only, "false" = no prescription needed. */
  prescription: string;
  /** "true" = popular picks (featured) only. */
  featured: string;
};

type ProductCatalogProps = {
  params: CatalogParams;
  /** Base path used for filter links (e.g. /products or /categories/123). */
  basePath: string;
  /** When rendered on a category page the category list links to category pages instead. */
  lockedCategory?: Category | null;
  title: string;
  description?: string;
  breadcrumbs: ReactNode;
};

const sortOptions = [
  { value: "", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

const typeOptions = [
  { value: "", label: "All products" },
  { value: "false", label: "No prescription needed" },
  { value: "true", label: "Prescription only" },
];

function buildHref(basePath: string, params: Partial<CatalogParams>) {
  const query = new URLSearchParams();
  if (params.page && params.page > 1) query.set("page", String(params.page));
  if (params.search) query.set("search", params.search);
  if (params.categoryId) query.set("categoryId", params.categoryId);
  if (params.sort) query.set("sort", params.sort);
  if (params.prescription) query.set("prescription", params.prescription);
  if (params.featured) query.set("featured", params.featured);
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
      featured: params.featured || undefined,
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
  const linkParams = { ...params, page: 1 };

  const categoryHref = (id: string) => (lockedCategory ? `/categories/${id}` : buildHref(basePath, { ...linkParams, categoryId: id }));
  const allHref = lockedCategory ? "/products" : buildHref(basePath, { ...linkParams, categoryId: "" });
  const typeHref = (value: string) => buildHref(basePath, { ...linkParams, prescription: value });
  const featuredHref = buildHref(basePath, { ...linkParams, featured: params.featured === "true" ? "" : "true" });
  const sortHref = (value: string) => buildHref(basePath, { ...linkParams, sort: value });

  const activeType = typeOptions.find((option) => option.value === params.prescription) || typeOptions[0];
  const activeCategoryName = !lockedCategory && params.categoryId ? categoryNames.get(params.categoryId) : undefined;
  const chips = [
    params.search ? { label: `“${params.search}”`, href: buildHref(basePath, { ...linkParams, search: "" }) } : null,
    activeCategoryName ? { label: activeCategoryName, href: buildHref(basePath, { ...linkParams, categoryId: "" }) } : null,
    params.prescription ? { label: activeType.label, href: typeHref("") } : null,
    params.featured === "true" ? { label: "Popular picks", href: buildHref(basePath, { ...linkParams, featured: "" }) } : null,
  ].filter(Boolean) as { label: string; href: string }[];
  const filterCount = chips.length + (params.sort ? 1 : 0);

  const mobileGroups: FilterGroup[] = [
    {
      title: "Sort by",
      options: sortOptions.map((option) => ({ label: option.label, href: sortHref(option.value), active: params.sort === option.value })),
    },
    {
      title: "Product type",
      options: typeOptions.map((option) => ({ label: option.label, href: typeHref(option.value), active: params.prescription === option.value })),
    },
    {
      title: "Show",
      options: [
        { label: "Everything", href: buildHref(basePath, { ...linkParams, featured: "" }), active: params.featured !== "true" },
        { label: "Popular picks", href: buildHref(basePath, { ...linkParams, featured: "true" }), active: params.featured === "true" },
      ],
    },
    {
      title: "Category",
      options: [
        { label: lockedCategory ? "All products" : "All categories", href: allHref, active: !categoryId },
        ...validCategories.map((category) => ({ label: category.name, href: categoryHref(category.id), active: categoryId === category.id })),
      ],
    },
  ];

  const showPromo = activePage === 1 && params.prescription !== "false";

  return (
    <div>
      <div className="border-b border-sand-200 bg-gradient-to-b from-brand-50/70 to-white">
        <div className="container-page py-5 sm:py-8">
          {breadcrumbs}
          <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl">{title}</h1>
              <p className="mt-1 hidden max-w-2xl text-sm leading-6 text-ink-700 sm:block sm:text-base">
                {description || "Genuine medicines and health products, checked by our pharmacists. Pay with mobile money and get delivery across Zambia."}
              </p>
            </div>
            <form action={basePath} method="get" role="search" className={cn("relative w-full lg:max-w-sm", lockedCategory ? "" : "hidden sm:block")}>
              <label htmlFor="catalog-search" className="sr-only">Search {lockedCategory ? lockedCategory.name : "the shop"}</label>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-700" aria-hidden="true" />
              <input
                id="catalog-search"
                name="search"
                type="search"
                defaultValue={params.search}
                placeholder={lockedCategory ? `Search in ${lockedCategory.name}` : "Search medicines, brands, symptoms"}
                className="h-12 w-full rounded-full border border-sand-300 bg-white pl-11 pr-24 text-base text-ink-950 shadow-sm outline-none focus-visible:outline-none transition placeholder:text-ink-700/60 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 sm:text-sm"
              />
              {!lockedCategory && params.categoryId ? <input type="hidden" name="categoryId" value={params.categoryId} /> : null}
              {params.prescription ? <input type="hidden" name="prescription" value={params.prescription} /> : null}
              {params.sort ? <input type="hidden" name="sort" value={params.sort} /> : null}
              {params.featured ? <input type="hidden" name="featured" value={params.featured} /> : null}
              <button type="submit" className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">Search</button>
            </form>
          </div>
          <ul className="mt-4 hidden flex-wrap gap-x-6 gap-y-2 text-sm text-ink-800 sm:flex">
            <li className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" /> Genuine, pharmacist-checked</li>
            <li className="inline-flex items-center gap-1.5"><Truck className="h-4 w-4 text-brand-600" aria-hidden="true" /> Delivery across Zambia or branch pickup</li>
            <li className="inline-flex items-center gap-1.5"><MessageCircle className="h-4 w-4 text-brand-600" aria-hidden="true" /> Free pharmacist advice, 24/7</li>
          </ul>
        </div>
      </div>

      <div className="container-page pb-10 pt-4 sm:pt-6">
        {/* Phones and tablets: category rail */}
        <nav aria-label="Categories" className="-mx-4 overflow-x-auto px-4 pb-1 scrollbar-none sm:-mx-6 sm:px-6 lg:hidden">
          <ul className="flex w-max gap-2">
            <li><Link href={allHref} className={chip(!categoryId)}>All</Link></li>
            {validCategories.map((category) => (
              <li key={category.id}><Link href={categoryHref(category.id)} className={chip(categoryId === category.id)}>{category.name}</Link></li>
            ))}
          </ul>
        </nav>

        <div className="mt-4 grid grid-cols-1 gap-8 lg:mt-0 lg:grid-cols-[14.5rem_minmax(0,1fr)]">
          <aside className="hidden lg:block" aria-label="Filters">
            <div className="sticky top-36 space-y-6">
              <FilterSection title="Category">
                <ul className="space-y-0.5">
                  <li><Link href={allHref} className={sideLink(!categoryId)}>{lockedCategory ? "All products" : "All categories"}</Link></li>
                  {validCategories.map((category) => {
                    const Icon = getCategoryIcon(category.name);
                    return (
                      <li key={category.id}>
                        <Link href={categoryHref(category.id)} className={sideLink(categoryId === category.id)} aria-current={categoryId === category.id ? "page" : undefined}>
                          <Icon className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
                          <span className="truncate">{category.name}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </FilterSection>

              <FilterSection title="Product type">
                <ul className="space-y-0.5">
                  {typeOptions.map((option) => {
                    const active = params.prescription === option.value;
                    return (
                      <li key={option.label}>
                        <Link href={typeHref(option.value)} className={sideLink(active)} aria-current={active ? "true" : undefined}>
                          <span className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded-full border", active ? "border-brand-600" : "border-sand-300")} aria-hidden="true">
                            {active ? <span className="h-2 w-2 rounded-full bg-brand-600" /> : null}
                          </span>
                          {option.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </FilterSection>

              <FilterSection title="Show">
                <Link href={featuredHref} className={sideLink(params.featured === "true")} aria-current={params.featured === "true" ? "true" : undefined}>
                  <span className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] leading-none", params.featured === "true" ? "border-brand-600 bg-brand-600 text-white" : "border-sand-300")} aria-hidden="true">
                    {params.featured === "true" ? "✓" : null}
                  </span>
                  <Sparkles className="h-4 w-4 text-amber-500" aria-hidden="true" /> Popular picks
                </Link>
              </FilterSection>

              <div className="rounded-2xl bg-brand-50 p-4">
                <p className="text-sm font-semibold text-ink-950">Can&apos;t find your medicine?</p>
                <p className="mt-1 text-xs leading-5 text-ink-700">Our pharmacists can source it or suggest an alternative.</p>
                <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800">Ask on WhatsApp <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></a>
              </div>
            </div>
          </aside>

          <section aria-label="Products" className="min-w-0">
            <div className="sticky top-[7.25rem] z-20 -mx-4 border-b border-sand-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:pt-0 lg:backdrop-blur-none">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-ink-700" aria-live="polite">
                  <span className="font-semibold text-ink-950">{productPage.total}</span> {productPage.total === 1 ? "product" : "products"}
                  {params.search ? <> for <span className="font-semibold text-ink-950">&ldquo;{params.search}&rdquo;</span></> : null}
                </p>
                <div className="flex items-center gap-2">
                  <MobileFilters groups={mobileGroups} activeCount={filterCount} resultCount={productPage.total} clearHref={lockedCategory ? basePath : "/products"} />
                  <div className="hidden lg:block"><Suspense fallback={null}><SortSelect /></Suspense></div>
                </div>
              </div>
              {chips.length > 0 ? (
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {chips.map((item) => <FilterChip key={item.label} href={item.href} label={item.label} />)}
                  <Link href={lockedCategory ? basePath : "/products"} className="text-sm font-medium text-brand-700 hover:underline">Clear all</Link>
                </div>
              ) : null}
            </div>

            {products.length > 0 ? (
              <>
                <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                  {products.map((product, index) => (
                    <li key={product.id || `product-${index}`} className="min-w-0">
                      <ProductCard
                        product={product}
                        priority={index < 4}
                        categoryName={lockedCategory ? undefined : product.categoryId ? categoryNames.get(product.categoryId) : undefined}
                      />
                    </li>
                  ))}
                </ul>

                {showPromo ? <PrescriptionBanner /> : null}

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
              <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-sand-300 px-6 py-14 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sand-100 text-ink-700"><SearchX className="h-6 w-6" aria-hidden="true" /></span>
                <h2 className="mt-4 text-lg font-semibold text-ink-950">{params.search ? `We couldn't find "${params.search}"` : "No products match these filters"}</h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-ink-700">Check the spelling, try a brand or generic name, or ask our pharmacists. We can often source items that aren&apos;t listed online.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link href={lockedCategory ? basePath : "/products"} className="btn-primary">{chips.length ? "Clear filters" : "Browse all products"}</Link>
                  <a href={`${site.whatsapp}?text=${encodeURIComponent(params.search ? `Hi WeCure, do you have ${params.search}?` : "Hi WeCure, I'm looking for a product.")}`} target="_blank" rel="noopener noreferrer" className="btn-secondary"><MessageCircle className="h-4 w-4" aria-hidden="true" /> Ask a pharmacist</a>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function PrescriptionBanner() {
  return (
    <Link href="/prescription" className="group mt-6 flex flex-col gap-4 rounded-2xl bg-plum-600 p-5 text-white transition hover:bg-plum-700 sm:flex-row sm:items-center sm:p-6">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15"><FileUp className="h-6 w-6" aria-hidden="true" /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-semibold leading-snug">Can&apos;t see your medicine, or have a prescription?</span>
        <span className="mt-1 block text-sm text-plum-100">Upload a photo of your prescription and a pharmacist will prepare your order and confirm the price.</span>
      </span>
      <span className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-5 text-sm font-semibold text-plum-700">Upload prescription <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" /></span>
    </Link>
  );
}

function FilterSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-b border-sand-200 pb-5 last:border-0">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink-700">{title}</h2>
      {children}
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
    <Link href={href} className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800 ring-1 ring-inset ring-brand-200 hover:bg-brand-100" aria-label={`Remove filter ${label}`}>
      {label} <X className="h-3 w-3" aria-hidden="true" />
    </Link>
  );
}

export function readCatalogParams(raw: Record<string, string | string[] | undefined> | undefined): CatalogParams {
  const get = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() || "";
  const page = Number.parseInt(get(raw?.page), 10);
  const prescription = get(raw?.prescription);
  return {
    page: Number.isFinite(page) && page > 0 ? page : 1,
    search: get(raw?.search),
    categoryId: get(raw?.categoryId),
    sort: get(raw?.sort),
    prescription: prescription === "true" || prescription === "false" ? prescription : "",
    featured: get(raw?.featured) === "true" ? "true" : "",
  };
}
