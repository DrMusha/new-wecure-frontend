import type { Metadata } from "next";
import { CardPaymentReturn } from "@/components/card-payment-return";
import { CheckoutSteps } from "@/components/checkout-steps";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Card payment status",
  description: "Confirming your secure card payment.",
  robots: { index: false, follow: false },
};

export default function CardPaymentReturnPage() {
  return (
    <div className="min-h-screen bg-sand-50/60 text-ink-950">
      <SiteHeader />
      <main id="content" className="container-page py-6 sm:py-10">
        <div className="mx-auto max-w-2xl"><CheckoutSteps current="pay" /></div>
        <div className="mt-8"><CardPaymentReturn /></div>
      </main>
      <SiteFooter />
    </div>
  );
}
