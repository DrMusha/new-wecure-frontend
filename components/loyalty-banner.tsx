import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileUp, Gift, MessageCircle } from "lucide-react";
import { site } from "@/lib/site";

/** Prescription and rewards promos shown together on the home page. */
export function LoyaltyBanner() {
  return (
    <section className="container-page grid gap-4 py-4 lg:grid-cols-[1.4fr_1fr]">
      <div className="relative overflow-hidden rounded-3xl bg-brand-700 text-white">
        <div className="relative z-10 max-w-md p-6 sm:p-8">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-brand-100"><FileUp className="h-4 w-4" aria-hidden="true" />Prescription service</p>
          <h2 className="mt-3 text-2xl font-semibold leading-tight sm:text-3xl">Have a prescription? Send it and we&apos;ll do the rest.</h2>
          <p className="mt-3 text-sm leading-6 text-brand-50/90">Upload a clear photo. A licensed pharmacist reviews it, confirms your medicines and price, then prepares your order.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/prescription" className="btn bg-white text-brand-800 hover:bg-brand-50">Upload prescription <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn border border-white/40 text-white hover:bg-white/10"><MessageCircle className="h-4 w-4" aria-hidden="true" />Send on WhatsApp</a>
          </div>
        </div>
        <div className="absolute inset-y-0 right-0 hidden w-2/5 sm:block">
          <Image src="/assets/hero-products.jpg" alt="" fill sizes="40vw" className="object-cover opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-700 via-brand-700/40 to-transparent" />
        </div>
      </div>

      <Link href="/loyalty" className="group flex flex-col justify-between rounded-3xl bg-plum-600 p-6 text-white transition hover:bg-plum-700 sm:p-8">
        <div>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15"><Gift className="h-5 w-5" aria-hidden="true" /></span>
          <h2 className="mt-4 text-2xl font-semibold leading-tight">Earn up to 2.9% back on every delivered order.</h2>
          <p className="mt-2 text-sm leading-6 text-plum-100">WeCure Rewards is free and automatic. Use your credit to pay for your next order.</p>
        </div>
        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold">See how rewards work <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" /></span>
      </Link>
    </section>
  );
}
