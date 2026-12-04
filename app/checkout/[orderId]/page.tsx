import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CheckoutClient } from "@/components/checkout-client";
import { CheckoutSteps } from "@/components/checkout-steps";

export const metadata: Metadata = {
  title: "Secure payment",
  description: "Complete payment for your WeCure order.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  return (
    <div className="min-h-screen bg-sand-50/60 text-ink-950">
      <SiteHeader />
      <main id="content" className="container-page py-6 sm:py-10">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Secure payment</h1>
        <div className="mt-5 max-w-2xl"><CheckoutSteps current="pay" /></div>
        <div className="mt-6">
          <CheckoutClient orderId={orderId} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
