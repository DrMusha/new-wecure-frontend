import type { Metadata } from "next";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { ProductCatalog, readCatalogParams } from "@/components/catalog/product-catalog";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { listCategories } from "@/lib/backend";

type ProductsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ searchParams }: ProductsPageProps): Promise<Metadata> {
  const params = readCatalogParams(await searchParams);
  if (params.search) {
    return { title: `Search results for “${params.search}”`, robots: { index: false, follow: true } };
  }
  return {
    title: "Shop medicines & health products",
    description: "Browse genuine medicines, vitamins, baby care, first aid and personal care from WeCure Pharmacy. Pay with mobile money and get delivery across Zambia.",
    alternates: { canonical: "/products" },
  };
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = readCatalogParams(await searchParams);
  const categories = params.categoryId ? await listCategories().catch(() => []) : [];
  const activeCategory = categories.find((category) => category.id === params.categoryId);
  const title = params.search ? "Search results" : activeCategory?.name || "All products";

  return (
    <div className="min-h-screen bg-white text-ink-950">
      <SiteHeader />
      <main id="content">
        <ProductCatalog
          params={params}
          basePath="/products"
          title={title}
          breadcrumbs={<PageBreadcrumbs items={[{ label: "Shop", href: params.search || params.categoryId ? "/products" : undefined }, ...(activeCategory ? [{ label: activeCategory.name }] : [])]} />}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
