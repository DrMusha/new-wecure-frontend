"use client";

import Link from "next/link";
import { FileUp, Menu, MessageCircle, Phone, X } from "lucide-react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { AuthStatus } from "@/components/auth-status";
import { CartLink } from "@/components/cart-link";
import { EmergencyBanner } from "@/components/emergency-banner";
import { MobileNavigation } from "@/components/mobile-navigation";
import { ProductSearch } from "@/components/product-search";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const links = [
  { href: "/products", label: "Shop all" },
  { href: "/categories", label: "Categories" },
  { href: "/prescription", label: "Upload prescription" },
  { href: "/medical-card", label: "Health card" },
  { href: "/loyalty", label: "Rewards" },
  { href: "/contact", label: "Help & contact" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname() || "";

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <EmergencyBanner />
      <header className="sticky top-0 z-50 border-b border-sand-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="container-page flex h-16 items-center gap-3 lg:h-[4.5rem] lg:gap-6">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            className="-ml-2 inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-900 transition hover:bg-sand-100 lg:hidden"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <BrandMark href="/" compact />

          <div className="hidden min-w-0 flex-1 md:block lg:max-w-2xl">
            <ProductSearch compact id="header-product-search" />
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <AuthStatus />
            <CartLink />
          </div>
        </div>

        <div className={cn("container-page pb-3 md:hidden", pathname === "/" && "hidden")}>
          <ProductSearch compact id="mobile-header-product-search" />
        </div>

        <nav aria-label="Main navigation" className="hidden border-t border-sand-100 lg:block">
          <div className="container-page flex h-11 items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(pathname, link.href) ? "page" : undefined}
                className={cn(
                  "inline-flex h-full items-center gap-1.5 border-b-2 px-3 text-sm font-medium transition",
                  isActive(pathname, link.href)
                    ? "border-brand-600 text-brand-700"
                    : "border-transparent text-ink-800 hover:text-brand-700",
                )}
              >
                {link.href === "/prescription" ? <FileUp className="h-4 w-4" aria-hidden="true" /> : null}
                {link.label}
              </Link>
            ))}
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-ink-800 hover:text-brand-700">
              <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Ask a pharmacist
            </a>
          </div>
        </nav>

        {isMobileMenuOpen ? (
          <div id="mobile-navigation" className="max-h-[calc(100vh-8rem)] overflow-y-auto border-t border-sand-200 bg-white lg:hidden">
            <div className="container-page py-4">
              <ul className="divide-y divide-sand-100">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      aria-current={isActive(pathname, link.href) ? "page" : undefined}
                      className={cn("flex items-center justify-between py-3.5 text-base font-medium", isActive(pathname, link.href) ? "text-brand-700" : "text-ink-950")}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <a href={`tel:${site.phone}`} className="btn-secondary py-2.5"><Phone className="h-4 w-4" /> Call us</a>
                <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-secondary py-2.5"><MessageCircle className="h-4 w-4 text-emerald-600" /> WhatsApp</a>
              </div>
            </div>
          </div>
        ) : null}
      </header>
      <MobileNavigation />
    </>
  );
}
