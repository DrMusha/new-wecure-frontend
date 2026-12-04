import type { MetadataRoute } from "next";
import { listCategories, listProductsPage } from "@/lib/backend";
import { getSiteUrl } from "@/lib/site";

export const revalidate = 3600;

const MAX_PAGES = 20;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/products`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/categories`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/prescription`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/loyalty`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];

  const categories = await listCategories().catch(() => []);
  const categoryPages: MetadataRoute.Sitemap = categories
    .filter((category) => category.id)
    .map((category) => ({ url: `${base}/categories/${category.id}`, lastModified: category.updatedAt ? new Date(category.updatedAt) : now, changeFrequency: "weekly", priority: 0.7 }));

  const productPages: MetadataRoute.Sitemap = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const result = await listProductsPage({ status: "published", page, pageSize: 100 }).catch(() => null);
    if (!result) break;
    for (const product of result.items) {
      if (!product.id) continue;
      productPages.push({ url: `${base}/products/${product.id}`, lastModified: product.updatedAt ? new Date(product.updatedAt) : now, changeFrequency: "weekly", priority: 0.6 });
    }
    if (page >= result.totalPages) break;
  }

  return [...staticPages, ...categoryPages, ...productPages];
}
