import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { ProductCatalog, readCatalogParams } from "@/components/catalog/product-catalog";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCategory } from "@/lib/backend";

type CategoryPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const category = await getCategory(id);
    return {
      title: `${category.name} | Buy online in Zambia`,
      description: category.description || `Shop ${category.name.toLowerCase()} products from WeCure Pharmacy with delivery across Zambia.`,
      alternates: { canonical: `/categories/${id}` },
    };
  } catch {
    return { title: "Category" };
  }
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { id } = await params;
  const category = await getCategory(id).catch(() => null);
  if (!category || !category.id) notFound();
  const catalogParams = { ...readCatalogParams(await searchParams), categoryId: "" };

  return (
    <div className="min-h-screen bg-white text-ink-950">
      <SiteHeader />
      <main id="content">
        <ProductCatalog
          params={catalogParams}
          basePath={`/categories/${id}`}
          lockedCategory={category}
          title={category.name}
          description={category.description}
          breadcrumbs={<PageBreadcrumbs items={[{ label: "Categories", href: "/categories" }, { label: category.name }]} />}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
