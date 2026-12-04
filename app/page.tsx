import { CategoryGrid } from "@/components/category-grid";
import { CustomerReviews } from "@/components/customer-reviews";
import { FeaturedProducts } from "@/components/featured-products";
import { Hero } from "@/components/hero";
import { HomeActions } from "@/components/home-actions";
import { HowItWorks } from "@/components/how-it-works";
import { LoyaltyBanner } from "@/components/loyalty-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteUrl, site } from "@/lib/site";

export default function HomePage() {
  const siteUrl = getSiteUrl();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: site.name,
    url: siteUrl,
    logo: `${siteUrl}/assets/wecure-logo-wide.png`,
    telephone: site.phone,
    email: site.email,
    openingHours: "Mo-Su 00:00-23:59",
    address: { "@type": "PostalAddress", streetAddress: site.branches[0].address, addressLocality: "Lusaka", addressCountry: "ZM" },
    potentialAction: { "@type": "SearchAction", target: `${siteUrl}/products?search={search_term_string}`, "query-input": "required name=search_term_string" },
  };

  return (
    <div className="min-h-screen bg-white text-ink-950">
      <SiteHeader />
      <main id="content">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <Hero />
        <HomeActions />
        <CategoryGrid />
        <FeaturedProducts />
        <LoyaltyBanner />
        <HowItWorks />
        <CustomerReviews />
      </main>
      <SiteFooter />
    </div>
  );
}
