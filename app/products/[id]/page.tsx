import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { BadgeCheck, ChevronDown, FileText, Lock, MessageCircle, Package, Phone, ShieldCheck, Store, Tag, Truck } from "lucide-react";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { BackToResults } from "@/components/navigation/back-link";
import { ProductCard, discountPercent } from "@/components/product-card";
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
  if (!product) {
    // The old site listed a category's products at /products/<category id>.
    const category = await getCategory(id).catch(() => null);
    if (category?.id) permanentRedirect(`/categories/${category.id}`);
    notFound();
  }

  const [category, related, popular] = await Promise.all([
    product.categoryId ? getCategory(product.categoryId).catch(() => null) : Promise.resolve(null),
    product.categoryId ? listProducts({ status: "published", categoryId: product.categoryId, limit: 9 }).catch(() => []) : Promise.resolve([]),
    listProducts({ status: "published", featured: true, limit: 10 }).catch(() => []),
  ]);
  const sameCategory = related.filter((item) => item?.id && item.id !== product.id);
  const seen = new Set([product.id, ...sameCategory.map((item) => item.id)]);
  const fillers = popular.filter((item) => item?.id && !seen.has(item.id));
  const relatedProducts = [...sameCategory, ...fillers].slice(0, 8);
  const relatedTitle = sameCategory.length >= 4 && category ? `More in ${category.name}` : "You may also need";
  const discount = discountPercent(product);
  const hasPromotion = discount > 0;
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
      <main id="content" className="container-page py-3 pb-28 sm:py-8 md:pb-8">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <div className="flex items-center justify-between gap-4">
          <PageBreadcrumbs
            className="hidden sm:block"
            items={[
              { label: "Shop", href: "/products" },
              ...(category ? [{ label: category.name, href: `/categories/${category.id}` }] : []),
              { label: product.name },
            ]}
          />
          <BackToResults className="-ml-1 shrink-0 sm:ml-0" />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-6 sm:mt-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
          <div className="lg:sticky lg:top-36 lg:self-start">
            <ProductGallery images={product.images ?? []} name={product.name} />
          </div>

          <div className="min-w-0">
            {category ? <Link href={`/categories/${category.id}`} className="text-sm font-medium text-brand-700 hover:underline">{category.name}</Link> : null}
            <h1 className="mt-1 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{product.name}</h1>

            <ul className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
              {product.packSize ? <li className="inline-flex items-center gap-1.5 rounded-full bg-sand-100 px-2.5 py-1 text-ink-800"><Package className="h-3.5 w-3.5" aria-hidden="true" /> {product.packSize}</li> : null}
              {product.isPrescription ? (
                <li className="inline-flex items-center gap-1.5 rounded-full bg-plum-50 px-2.5 py-1 text-plum-700 ring-1 ring-inset ring-plum-200"><FileText className="h-3.5 w-3.5" aria-hidden="true" /> Prescription medicine</li>
              ) : (
                <li className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-800 ring-1 ring-inset ring-emerald-200"><ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> No prescription needed</li>
              )}
              <li className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-brand-800 ring-1 ring-inset ring-brand-200"><BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Genuine product</li>
            </ul>

            <div className="mt-5 rounded-2xl border border-sand-200 p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <p className={`text-3xl font-semibold tracking-tight ${hasPromotion ? "text-plum-600" : "text-ink-950"}`}>{formatPrice(product.price)}</p>
                {hasPromotion ? <p className="text-base text-ink-700 line-through">{formatPrice(product.originalPrice)}</p> : null}
              </div>
              {hasPromotion ? (
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700"><Tag className="h-4 w-4" aria-hidden="true" /> You save {formatPrice(product.originalPrice! - product.price)} ({discount}%){product.promotionLabel ? ` · ${product.promotionLabel}` : ""}</p>
              ) : null}
              <p className="mt-1 text-xs text-ink-700">Any delivery fee is shown before you pay.</p>

              {product.isPrescription ? (
                <div className="mt-4 flex gap-3 rounded-xl bg-plum-50 p-3.5">
                  <FileText className="mt-0.5 h-5 w-5 shrink-0 text-plum-600" aria-hidden="true" />
                  <div className="text-sm leading-6 text-ink-900">
                    <p className="font-semibold text-plum-700">You&apos;ll need a valid prescription</p>
                    <p>Add it to your bag and attach your prescription at checkout, or <Link href="/prescription" className="font-semibold text-plum-700 underline">upload it now</Link>. A pharmacist checks it before we dispense.</p>
                  </div>
                </div>
              ) : null}

              <ProductPurchasePanel product={product} />
            </div>

            <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              <li className="flex items-start gap-2.5"><Truck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" /><span><span className="block font-semibold text-ink-950">Delivery across Zambia</span><span className="text-ink-700">Fee shown before you pay</span></span></li>
              <li className="flex items-start gap-2.5"><Store className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" /><span><span className="block font-semibold text-ink-950">Free branch pickup</span><span className="text-ink-700">{site.branches.map((branch) => branch.name).join(", ")}</span></span></li>
              <li className="flex items-start gap-2.5"><Lock className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" /><span><span className="block font-semibold text-ink-950">Secure payment</span><span className="text-ink-700">{site.cardPayments ? "Mobile money or card" : "MTN, Airtel & Zamtel"}</span></span></li>
            </ul>

            <a href={`${site.whatsapp}?text=${encodeURIComponent(`Hi WeCure, I have a question about ${product.name}.`)}`} target="_blank" rel="noopener noreferrer" className="mt-5 flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-950 transition hover:bg-emerald-100">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"><MessageCircle className="h-5 w-5" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1"><span className="block font-semibold">Not sure this is right for you?</span><span className="text-emerald-900/80">Ask a pharmacist on WhatsApp about dosage, side effects or alternatives. It&apos;s free.</span></span>
            </a>
          </div>
        </div>

        <div className="mt-10 max-w-3xl">
          <div className="divide-y divide-sand-200 rounded-2xl border border-sand-200">
            <InfoSection title="Product details" open>
              <div className="whitespace-pre-line">{product.description || "Ask our pharmacists for full product information, dosage guidance and suitability."}</div>
              {product.packSize ? <p className="mt-3"><span className="font-semibold text-ink-950">Pack size:</span> {product.packSize}</p> : null}
            </InfoSection>
            <InfoSection title="Using it safely">
              <ul className="list-disc space-y-1.5 pl-5">
                <li>Always read the label and patient leaflet before use.</li>
                <li>Do not take more than the stated dose.</li>
                <li>If symptoms persist or get worse, speak to a pharmacist or doctor.</li>
                <li>Check with us first if you are pregnant, breastfeeding, or taking other medicines.</li>
                <li>Keep all medicines out of the reach of children.</li>
              </ul>
            </InfoSection>
            <InfoSection title="Delivery, pickup & payment">
              <p>We deliver across Zambia. In Lusaka you see the delivery fee before you pay; for other towns our team confirms the fee with you first. You can also collect your order free from one of our branches.</p>
              <p className="mt-2">Pay securely with {site.cardPayments ? "mobile money or card" : "MTN MoMo, Airtel Money or Zamtel Kwacha"}.</p>
              <PaymentBadges size="xs" className="mt-3" />
            </InfoSection>
          </div>

        </div>

        {relatedProducts.length > 0 ? (
          <section className="mt-12" aria-labelledby="related-products">
            <div className="flex items-end justify-between gap-4">
              <h2 id="related-products" className="text-xl font-semibold">{relatedTitle}</h2>
              <Link href={category ? `/categories/${category.id}` : "/products"} className="text-sm font-semibold text-brand-700 hover:underline">See all</Link>
            </div>
            <ul className="-mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 scrollbar-none sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-4 lg:overflow-visible lg:px-0">
              {relatedProducts.map((item) => (
                <li key={item.id} className="w-[44vw] max-w-[13rem] shrink-0 snap-start lg:w-auto lg:max-w-none">
                  <ProductCard product={item} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </div>
  );
}

function InfoSection({ title, open = false, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="group" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-base font-semibold text-ink-950 marker:hidden [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-5 w-5 shrink-0 text-ink-700 transition group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="px-5 pb-5 text-[15px] leading-7 text-ink-800">{children}</div>
    </details>
  );
}
