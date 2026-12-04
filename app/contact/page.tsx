import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact us & branches",
  description: "Call, WhatsApp or visit WeCure Pharmacy in Lusaka. Branches in Avondale, Chalala and Cairo Road. Open 24 hours.",
  alternates: { canonical: "/contact" },
};

const faqs = [
  { q: "How do I order prescription medicine?", a: "Add the medicine to your bag and upload a clear photo of your valid prescription. A pharmacist reviews it, confirms your order and contacts you if anything needs checking." },
  { q: "How do I pay?", a: "Pay with MTN, Airtel or Zamtel mobile money. You approve the payment on your own phone with your PIN, and WeCure never sees it." },
  { q: "Where do you deliver?", a: "We deliver across Zambia. In Lusaka you'll see the delivery fee before you pay, and for other towns our team confirms the fee with you first. You can also collect from any branch for free." },
  { q: "How do I track my order?", a: "Sign in and open My orders to see the payment and delivery status of every order. You can also call or WhatsApp us with your order number." },
];

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white text-ink-950">
      <SiteHeader />
      <main id="content" className="container-page py-6 sm:py-8">
        <PageBreadcrumbs items={[{ label: "Contact & help" }]} />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">We&apos;re here to help, day and night</h1>
        <p className="mt-1 max-w-2xl text-ink-700">Talk to a WeCure pharmacist about medicines, orders, prescriptions or delivery.</p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="card flex items-start gap-4 p-5 transition hover:border-emerald-300">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><MessageCircle className="h-5 w-5" aria-hidden="true" /></span>
            <span><span className="block font-semibold">WhatsApp</span><span className="block text-sm text-ink-700">Fastest reply. Send photos of prescriptions too.</span></span>
          </a>
          <a href={`tel:${site.phone}`} className="card flex items-start gap-4 p-5 transition hover:border-brand-300">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Phone className="h-5 w-5" aria-hidden="true" /></span>
            <span><span className="block font-semibold">{site.phoneDisplay}</span><span className="block text-sm text-ink-700">Call a pharmacist, 24 hours a day.</span></span>
          </a>
          <a href={`mailto:${site.email}`} className="card flex items-start gap-4 p-5 transition hover:border-brand-300">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-plum-50 text-plum-600"><Mail className="h-5 w-5" aria-hidden="true" /></span>
            <span className="min-w-0"><span className="block break-all font-semibold">{site.email}</span><span className="block text-sm text-ink-700">Bulk orders, corporate accounts and other enquiries.</span></span>
          </a>
        </div>

        <h2 className="mt-12 text-xl font-semibold">Our branches</h2>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-700"><Clock className="h-4 w-4 text-emerald-600" aria-hidden="true" /> {site.hours}</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {site.branches.map((branch) => (
            <li key={branch.name} className="rounded-2xl border border-sand-200 p-5">
              <MapPin className="h-5 w-5 text-brand-600" aria-hidden="true" />
              <p className="mt-3 font-semibold">{branch.name}</p>
              <p className="mt-1 text-sm text-ink-700">{branch.address}</p>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`WeCure Pharmacy ${branch.name} Lusaka`)}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex text-sm font-semibold text-brand-700 hover:underline">Get directions →</a>
            </li>
          ))}
        </ul>

        <h2 className="mt-12 text-xl font-semibold">Common questions</h2>
        <div className="mt-4 divide-y divide-sand-200 rounded-2xl border border-sand-200">
          {faqs.map((faq) => (
            <details key={faq.q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {faq.q}
                <span className="text-xl leading-none text-ink-700 transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-sm leading-6 text-ink-700">{faq.a}</p>
            </details>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
