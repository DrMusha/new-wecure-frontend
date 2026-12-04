import Link from "next/link";
import { BadgeCheck, Clock, Lock, Mail, MapPin, MessageCircle, Phone, Truck } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { PaymentBadges } from "@/components/payment-badges";
import { site } from "@/lib/site";

const shopLinks = [
  { href: "/products", label: "All products" },
  { href: "/categories", label: "Categories" },
  { href: "/prescription", label: "Upload a prescription" },
  { href: "/loyalty", label: "Rewards" },
];

const accountLinks = [
  { href: "/account", label: "My account" },
  { href: "/orders", label: "Track my orders" },
  { href: "/medical-card", label: "Health card" },
  { href: "/bag", label: "My bag" },
];

const companyLinks = [
  { href: "/about", label: "About WeCure" },
  { href: "/contact", label: "Contact & help" },
  { href: "/terms", label: "Terms of service" },
  { href: "/privacy", label: "Privacy policy" },
];

const promises = [
  { icon: BadgeCheck, title: "Genuine medicines", text: "Sourced from approved suppliers" },
  { icon: MessageCircle, title: "Real pharmacists", text: "Advice by phone or WhatsApp" },
  { icon: Lock, title: "Secure payments", text: site.cardPayments ? "Mobile money and card" : "MTN, Airtel & Zamtel mobile money" },
  { icon: Truck, title: "Delivery or pickup", text: "Across Zambia, or pickup at our branches" },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-sand-50 text-ink-950 sm:mt-24">
      <div className="border-y border-sand-200 bg-white">
        <ul className="container-page grid grid-cols-2 gap-x-4 gap-y-5 py-6 lg:grid-cols-4">
          {promises.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs leading-5 text-ink-700">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="container-page py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_0.8fr_1.3fr] lg:gap-8">
          <div className="max-w-sm sm:col-span-2 lg:col-span-1">
            <BrandMark />
            <p className="mt-4 text-sm leading-6 text-ink-700">{site.description}</p>
            <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-ink-900">
              <Clock className="h-4 w-4 text-emerald-600" aria-hidden="true" /> {site.hours}
            </p>
          </div>

          <FooterLinks title="Shop" links={shopLinks} />
          <FooterLinks title="Your account" links={accountLinks} />
          <FooterLinks title="Company" links={companyLinks} />

          <div>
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
          <p className="text-xs text-ink-700">© {new Date().getFullYear()} WeCure Pharmacy. All rights reserved.</p>
          <PaymentBadges size="xs" />
        </div>
      </div>
    </footer>
  );
}

function FooterLinks({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-ink-950">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-sm text-ink-700 transition hover:text-brand-700">{link.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
