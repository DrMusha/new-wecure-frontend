import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, HeartHandshake, Lock, Truck } from "lucide-react";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About WeCure Pharmacy",
  description: "WeCure is a Zambian pharmacy serving the whole country, with branches in Avondale, Chalala and Cairo Road, bringing genuine medicines and pharmacist advice online.",
  alternates: { canonical: "/about" },
};

const values = [
  { icon: BadgeCheck, title: "Genuine medicines only", text: "Every product is sourced, stored and dispensed by our pharmacy team." },
  { icon: HeartHandshake, title: "Advice you can trust", text: "Our pharmacists check prescriptions and are available to answer questions any time." },
  { icon: Lock, title: "Private and secure", text: "Your health information and payments are handled with care and never sold." },
  { icon: Truck, title: "Convenient for you", text: "Order online, then get delivery anywhere in Zambia or collect from a branch." },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white text-ink-950">
      <SiteHeader />
      <main id="content" className="container-page py-6 sm:py-8">
        <PageBreadcrumbs items={[{ label: "About" }]} />
        <div className="mt-6 grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="eyebrow">About WeCure</p>
            <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">Your neighbourhood pharmacy, now online.</h1>
            <p className="mt-4 text-base leading-7 text-ink-800">WeCure Pharmacy serves the whole of Zambia, with branches in Avondale, Chalala and Cairo Road. Our online store brings the same care to your phone: genuine medicines, clear prices, pharmacist advice, and secure payment.</p>
            <p className="mt-3 text-base leading-7 text-ink-800">Whether you need everyday essentials, a repeat prescription, or help choosing the right product, our team is here {site.hours.toLowerCase()}.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary">Shop now</Link>
              <Link href="/contact" className="btn-secondary">Find a branch</Link>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-brand-50">
            <Image src="/assets/hero-pharmacist.jpg" alt="A WeCure pharmacist" fill sizes="(min-width: 1024px) 40rem, 100vw" className="object-cover object-[60%_25%]" />
          </div>
        </div>

        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map(({ icon: Icon, title, text }) => (
            <li key={title} className="card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <h2 className="mt-4 font-semibold">{title}</h2>
              <p className="mt-1 text-sm leading-6 text-ink-700">{text}</p>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
}
