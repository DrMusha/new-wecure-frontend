import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Lock, MessageCircle, Truck } from "lucide-react";
import { HomepageProductSearch } from "@/components/homepage-product-search";
import { site } from "@/lib/site";

const quickSearches = [
  { label: "Pain relief", href: "/products?search=pain" },
  { label: "Vitamins", href: "/products?search=vitamin" },
  { label: "Cold & flu", href: "/products?search=flu" },
  { label: "Baby care", href: "/products?search=baby" },
  { label: "Diabetes", href: "/products?search=diabet" },
];

const assurances = [
  { icon: BadgeCheck, label: "Genuine, pharmacist-checked medicines" },
  { icon: Lock, label: site.cardPayments ? "Secure mobile money & card payments" : "Secure mobile money payments" },
  { icon: Truck, label: "Delivery across Zambia or branch pickup" },
];

export function Hero() {
  return (
    <section className="relative z-10 overflow-x-clip bg-gradient-to-b from-brand-50 via-white to-white">
      <div className="container-page grid items-center gap-10 py-8 sm:py-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:py-16">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 shadow-sm ring-1 ring-brand-100">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" /> Zambia&apos;s No.1 Online Pharmacy<span className="text-brand-300" aria-hidden="true">·</span><span className="sm:hidden">Open 24/7</span><span className="hidden sm:inline">{site.hours}</span>
          </p>
          <h1 className="mt-4 text-[2rem] font-semibold leading-[1.1] tracking-tight text-ink-950 sm:text-5xl lg:text-[3.4rem]">
            Genuine medicines, <span className="text-brand-600">delivered with care.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-ink-700 sm:text-lg">
            Order everyday medicines, vitamins and personal care from a licensed pharmacy. Upload a prescription, pay securely, and get it delivered or ready for pickup.
          </p>

          <HomepageProductSearch />

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 scrollbar-none sm:flex-wrap sm:overflow-visible">
            <span className="shrink-0 self-center text-sm text-ink-700">Popular:</span>
            {quickSearches.map((item) => (
              <Link key={item.label} href={item.href} className="shrink-0 rounded-full border border-sand-200 bg-white px-3 py-1.5 text-sm font-medium text-ink-800 transition hover:border-brand-300 hover:text-brand-700">
                {item.label}
              </Link>
            ))}
          </div>

          {/* Photo for phones and tablets; the large layout shows it beside the text. */}
          <div className="relative mt-6 aspect-[16/10] overflow-hidden rounded-3xl bg-brand-100 sm:aspect-[2/1] lg:hidden">
            <Image src="/assets/hero-pharmacist.jpg" alt="A WeCure pharmacist in the dispensary" fill priority sizes="(min-width: 1024px) 0px, 100vw" className="object-cover object-[60%_22%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-transparent" aria-hidden="true" />
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="absolute bottom-3 left-3 right-3 flex items-center gap-3 rounded-2xl bg-white/95 p-3 shadow-lg backdrop-blur sm:right-auto sm:max-w-xs">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><MessageCircle className="h-5 w-5" aria-hidden="true" /></span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-ink-950">Not sure what you need?</span>
                <span className="block text-xs text-emerald-700">Chat with a pharmacist on WhatsApp</span>
              </span>
            </a>
          </div>

          <ul className="mt-8 grid gap-3 text-sm text-ink-800 sm:grid-cols-3 sm:gap-4">
            {assurances.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-start gap-2.5">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                <span className="leading-5">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto hidden w-full max-w-md lg:block">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-brand-100 shadow-[0_40px_80px_-40px_rgba(15,23,42,0.45)]">
            <Image src="/assets/hero-pharmacist.jpg" alt="A WeCure pharmacist in the dispensary" fill priority sizes="(min-width: 1024px) 28rem, 1px" className="object-cover object-[60%_20%]" />
          </div>
          <div className="absolute -left-10 bottom-10 w-64 rounded-2xl border border-sand-200 bg-white p-4 shadow-xl">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><MessageCircle className="h-5 w-5" aria-hidden="true" /></span>
              <div>
                <p className="text-sm font-semibold text-ink-950">Not sure what you need?</p>
                <p className="text-xs text-ink-700">Our pharmacists are here to help.</p>
              </div>
            </div>
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
              Chat on WhatsApp
            </a>
          </div>
          <div className="absolute -right-4 top-8 rounded-2xl border border-sand-200 bg-white px-4 py-3 shadow-lg">
            <p className="text-xs text-ink-700">Pay with</p>
            <p className="text-sm font-semibold text-ink-950">MTN · Airtel · Zamtel{site.cardPayments ? " · Card" : ""}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
