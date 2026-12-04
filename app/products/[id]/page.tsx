import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, FileText, Lock, MessageCircle, Phone, Truck } from "lucide-react";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { ProductPurchasePanel } from "@/components/product-purchase-panel";
import { PaymentBadges } from "@/components/payment-badges";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCategory, getProduct, listProducts, type Product } from "@/lib/backend";
import { formatPrice, getSiteUrl, site } from "@/lib/site";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

async function loadProduct(id: string): Promise<Product | null> {
  try {
    const product = await getProduct(id);
    return product.id ? product : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await loadProduct(id);
  if (!product) return { title: "Product not found" };
  const description = product.description?.slice(0, 155) || `Buy ${product.name}${product.packSize ? ` (${product.packSize})` : ""} online from WeCure Pharmacy for ${formatPrice(product.price)}. Delivery across Zambia.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${id}` },
    openGraph: { title: product.name, description, images: product.images?.[0] ? [{ url: product.images[0] }] : undefined },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await loadProduct(id);
  if (!product) notFound();

  const [category, related] = await Promise.all([
    product.categoryId ? getCategory(product.categoryId).catch(() => null) : Promise.resolve(null),
    product.categoryId ? listProducts({ status: "published", categoryId: product.categoryId, limit: 5 }).catch(() => []) : Promise.resolve([]),
  ]);
  const relatedProducts = related.filter((item) => item.id !== product.id).slice(0, 4);
  const hasPromotion = Boolean(product.originalPrice && product.originalPrice > product.price);
  const siteUrl = getSiteUrl();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images?.length ? product.images : undefined,
    category: category?.name,
    brand: { "@type": "Brand", name: site.name },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/products/${product.id}`,
      priceCurrency: "ZMW",
      price: product.price.toFixed(2),
      availability: "https://schema.org/InStock",
      seller: { "@type": "Organization", name: site.name },
    },
  };

  return (
    <div className="min-h-screen bg-white text-ink-950">
      <SiteHeader />
      <main id="content" className="container-page py-6 pb-28 sm:py-8 md:pb-8">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <PageBreadcrumbs
          items={[
            { label: "Shop", href: "/products" },
            ...(category ? [{ label: category.name, href: `/categories/${category.id}` }] : []),
            { label: product.name },
          ]}
        />

        <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <ProductGallery images={product.images ?? []} name={product.name} />

          <div className="min-w-0">
            {category ? <Link href={`/categories/${category.id}`} className="text-sm font-medium text-brand-700 hover:underline">{category.name}</Link> : null}
            <h1 className="mt-1 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{product.name}</h1>
            {product.packSize ? <p className="mt-1.5 text-sm text-ink-700">Pack size: <span className="font-medium text-ink-950">{product.packSize}</span></p> : null}

            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="text-3xl font-semibold tracking-tight">{formatPrice(product.price)}</p>
              {hasPromotion ? (
                <>
                  <p className="text-base text-ink-700 line-through">{formatPrice(product.originalPrice)}</p>
                  <span className="rounded-md bg-plum-600 px-2 py-0.5 text-xs font-semibold text-white">{product.promotionLabel || `Save ${formatPrice(product.originalPrice! - product.price)}`}</span>
                </>
              ) : null}
            </div>
            <p className="mt-1 text-xs text-ink-700">Delivery fee, if any, is shown before you pay.</p>

            {product.isPrescription ? (
              <div className="mt-5 flex gap-3 rounded-2xl border border-plum-200 bg-plum-50 p-4">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-plum-600" aria-hidden="true" />
                <div className="text-sm leading-6 text-ink-900">
                  <p className="font-semibold text-plum-700">Prescription required</p>
                  <p>Add it to your bag and attach a photo of your valid prescription at checkout. A pharmacist reviews it before your order is dispensed. <Link href="/prescription" className="font-semibold text-plum-700 underline">Upload now</Link></p>
                </div>
              </div>
            ) : null}

            <ProductPurchasePanel product={product} />

            <ul className="mt-6 divide-y divide-sand-200 rounded-2xl border border-sand-200 text-sm">
              <li className="flex items-start gap-3 p-4"><BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" /><span><span className="font-semibold">Genuine product.</span> Supplied and dispensed by WeCure Pharmacy.</span></li>
              <li className="flex items-start gap-3 p-4"><Truck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" /><span><span className="font-semibold">Delivery or pickup.</span> Delivery across Zambia, or collect from a WeCure branch.</span></li>
              <li className="flex items-start gap-3 p-4"><Lock className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" /><span className="min-w-0"><span className="font-semibold">Secure payment.</span> {site.cardPayments ? "Mobile money or card." : "Pay with mobile money."}<PaymentBadges size="xs" className="mt-2" /></span></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_20rem] lg:gap-12">
          <section aria-labelledby="product-details">
            <h2 id="product-details" className="text-lg font-semibold">Product details</h2>
            <div className="mt-3 whitespace-pre-line text-[15px] leading-7 text-ink-900">
              {product.description || "Ask our pharmacists for full product information, dosage guidance and suitability."}
            </div>
            <div className="mt-6 rounded-2xl bg-sand-50 p-4 text-sm leading-6 text-ink-800">
              <p className="font-semibold text-ink-950">Use medicines safely</p>
              <p className="mt-1">Always read the label and patient leaflet. Do not exceed the stated dose. If symptoms persist, or if you are pregnant, breastfeeding, or taking other medicines, speak to a pharmacist or doctor before use.</p>
            </div>
          </section>

          <aside className="h-fit rounded-2xl border border-sand-200 p-5">
            <p className="font-semibold">Questions about this product?</p>
            <p className="mt-1 text-sm leading-6 text-ink-700">Our pharmacists can advise on dosage, side effects and alternatives.</p>
            <div className="mt-4 grid gap-2">
              <a href={`${site.whatsapp}?text=${encodeURIComponent(`Hi WeCure, I have a question about ${product.name}.`)}`} target="_blank" rel="noopener noreferrer" className="btn bg-emerald-600 text-white hover:bg-emerald-700"><MessageCircle className="h-4 w-4" aria-hidden="true" /> Ask on WhatsApp</a>
              <a href={`tel:${site.phone}`} className="btn-secondary"><Phone className="h-4 w-4" aria-hidden="true" /> {site.phoneDisplay}</a>
            </div>
          </aside>
        </div>

        {relatedProducts.length > 0 ? (
          <section className="mt-14" aria-labelledby="related-products">
            <div className="flex items-end justify-between gap-4">
              <h2 id="related-products" className="text-xl font-semibold">More in {category?.name || "this category"}</h2>
              {category ? <Link href={`/categories/${category.id}`} className="text-sm font-semibold text-brand-700 hover:underline">See all</Link> : null}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {relatedProducts.map((item) => <ProductCard key={item.id} product={item} categoryName={category?.name} />)}
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </div>
  );
}
