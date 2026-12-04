import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { BagClient } from "@/components/bag-client";

export const metadata: Metadata = {
  title: "Your bag",
  description: "Review your bag, choose delivery or pickup, and pay securely.",
  robots: { index: false, follow: false },
};

export default function BagPage() {
  return (
    <div className="min-h-screen bg-sand-50/60 text-ink-950">
      <SiteHeader />
      <main id="content" className="container-page py-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Checkout</h1>
        <div className="mt-5">
          <BagClient />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
