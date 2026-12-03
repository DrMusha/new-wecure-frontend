import Link from "next/link";
import { FileUp, MessageCircle, PackageSearch, Phone, Send } from "lucide-react";

const actions = [
  { label: "Shop now", href: "/products", icon: PackageSearch },
  { label: "Upload prescription", href: "/prescription", icon: FileUp },
  { label: "Call now", href: "tel:+260771230217", icon: Phone },
  { label: "WhatsApp", href: "https://wa.me/260771230217", icon: MessageCircle },
  { label: "Bulk order quote", href: "mailto:info@wecurepharmacy.com?subject=Bulk%20order%20quotation", icon: Send },
];

export function HomeActions() {
  return <section className="border-y border-sand-200 bg-white">
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
      {actions.map((action, index) => { const Icon = action.icon; return <Link key={action.label} href={action.href} className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-3 text-sm font-semibold transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 ${index === 0 ? "border-brand-200 bg-brand-50 text-brand-700" : "border-sand-200 text-ink-900"}`}><Icon className="h-4 w-4 text-brand-600" />{action.label}</Link>; })}
      </div>
    </div>
  </section>;
}
