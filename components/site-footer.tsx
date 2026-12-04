import Link from "next/link";
import { BadgeCheck, Clock, Lock, Mail, MapPin, MessageCircle, Phone, Truck } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { PaymentBadges } from "@/components/payment-badges";
import { site } from "@/lib/site";

const linkGroups = [
  {
    title: "Shop",
    links: [
      { href: "/products", label: "All products" },
      { href: "/categories", label: "Categories" },
      { href: "/prescription", label: "Upload a prescription" },
      { href: "/loyalty", label: "Rewards" },
    ],
  },
  {
    title: "Your account",
    links: [
      { href: "/account", label: "My account" },
      { href: "/orders", label: "Track my orders" },
      { href: "/medical-card", label: "Health card" },
      { href: "/bag", label: "My bag" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About WeCure" },
      { href: "/contact", label: "Contact & help" },
      { href: "/terms", label: "Terms of service" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
];

const promises = [
  { icon: BadgeCheck, title: "Genuine medicines", text: "Sourced from approved suppliers" },
  { icon: MessageCircle, title: "Real pharmacists", text: "Advice by phone or WhatsApp" },
  { icon: Lock, title: "Secure payments", text: site.cardPayments ? "Mobile money and card" : "MTN, Airtel & Zamtel mobile money" },
  { icon: Truck, title: "Delivery or pickup", text: "Across Zambia, or at our branches" },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-sand-50 text-ink-950 sm:mt-24">
      <div className="border-y border-sand-200 bg-white">
        <ul className="container-page grid grid-cols-2 gap-x-4 gap-y-5 py-6 lg:grid-cols-4">
          {promises.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs leading-5 text-ink-700">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="container-page pb-24 pt-10 md:pb-10 lg:pt-12">
        {/* Help band: the quickest way to a pharmacist, from any page. */}
        <div className="flex flex-col gap-4 rounded-3xl bg-gradient-to-br from-plum-600 to-plum-700 p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <p className="text-lg font-semibold">Not sure what you need?</p>
            <p className="mt-1 text-sm leading-6 text-plum-100">Talk to a licensed pharmacist. {site.hours}.</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-plum-700 transition hover:bg-plum-50">
              <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" /> WhatsApp
            </a>
            <a href={`tel:${site.phone}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white/10 px-5 text-sm font-semibold text-white ring-1 ring-inset ring-white/30 transition hover:bg-white/20">
              <Phone className="h-4 w-4" aria-hidden="true" /> Call us
            </a>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-[1.4fr_0.8fr_0.8fr_0.8fr_1.3fr] lg:gap-8">
          <div className="col-span-2 max-w-sm lg:col-span-1">
            <BrandMark />
            <p className="mt-4 hidden text-sm leading-6 text-ink-700 sm:block">Genuine medicines, wellness and personal care from a licensed Zambian pharmacy, delivered across Zambia.</p>
            <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-ink-900 sm:mt-4">
              <Clock className="h-4 w-4 text-emerald-600" aria-hidden="true" /> {site.hours}
            </p>
          </div>

          {linkGroups.map((group) => <FooterLinks key={group.title} title={group.title} links={group.links} className={group.title === "Company" ? "hidden sm:block" : undefined} />)}

          <div className="col-span-2 sm:col-span-1">
            <h2 className="text-sm font-semibold text-ink-950">Visit or contact us</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-ink-700">
              {site.branches.map((branch) => (
                <li key={branch.name} className="flex gap-2.5">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  <span><span className="font-medium text-ink-950">{branch.name}</span> · {branch.address}</span>
                </li>
              ))}
              <li>
                <a href={`tel:${site.phone}`} className="flex items-center gap-2.5 font-medium text-ink-950 hover:text-brand-700">
                  <Phone className="h-4 w-4 text-brand-600" aria-hidden="true" /> {site.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="flex items-center gap-2.5 break-all font-medium text-ink-950 hover:text-brand-700">
                  <Mail className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" /> {site.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-sand-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          {/* On phones the Company column folds into this row to keep the footer short. */}
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-700 sm:hidden">
            {linkGroups[2].links.map((link) => <li key={link.href}><Link href={link.href} className="hover:text-brand-700">{link.label}</Link></li>)}
          </ul>
          <p className="text-xs text-ink-700">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <PaymentBadges size="xs" />
        </div>
      </div>
    </footer>
  );
}

function FooterLinks({ title, links, className }: { title: string; links: { href: string; label: string }[]; className?: string }) {
  return (
    <nav aria-label={title} className={className}>
      <h2 className="text-sm font-semibold text-ink-950">{title}</h2>
      <ul className="mt-3 space-y-1">
        {links.map((link) => (
          <li key={link.href}>
            {/* Taller tap targets on phones; tightens up on larger screens. */}
            <Link href={link.href} className="-mx-1 block rounded-md px-1 py-1.5 text-sm text-ink-700 transition hover:text-brand-700 sm:py-1">{link.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
