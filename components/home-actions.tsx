import Link from "next/link";
import { ArrowRight, FileUp, HeartPulse, Package, Phone } from "lucide-react";
import { site } from "@/lib/site";

const actions = [
  { title: "Upload a prescription", text: "Send a photo. A pharmacist checks it and prepares your order.", href: "/prescription", icon: FileUp, tone: "bg-plum-50 text-plum-600" },
  { title: "Track your order", text: "See status, delivery and payment for every order.", href: "/orders", icon: Package, tone: "bg-brand-50 text-brand-700" },
  { title: "Your health card", text: "Keep allergies, medication and readings in one place.", href: "/medical-card", icon: HeartPulse, tone: "bg-rose-50 text-rose-600" },
  { title: "Speak to a pharmacist", text: `Call ${site.phoneDisplay} any time, day or night.`, href: `tel:${site.phone}`, icon: Phone, tone: "bg-emerald-50 text-emerald-700" },
];

export function HomeActions() {
  return (
    <section aria-label="Quick actions" className="container-page -mt-2 sm:mt-0">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {actions.map(({ title, text, href, icon: Icon, tone }) => (
          <Link key={title} href={href} className="card group flex flex-col p-4 transition hover:-translate-y-0.5 hover:border-brand-200 sm:p-5">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
            <span className="mt-3 flex items-center gap-1 text-sm font-semibold text-ink-950 sm:text-base">
              {title}
              <ArrowRight className="h-4 w-4 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true" />
            </span>
            <span className="mt-1 hidden text-sm leading-5 text-ink-700 sm:block">{text}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
