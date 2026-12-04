import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
        <Link href={`/orders/${orderId}`} className="-ml-1 mb-2 inline-flex h-9 items-center gap-1.5 rounded-full pr-3 text-sm font-semibold text-brand-700 hover:text-brand-800">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Order details
        </Link>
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
