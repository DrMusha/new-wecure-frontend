import { BadgeCheck, MessageCircle, Phone, Truck } from "lucide-react";
import { site } from "@/lib/site";

/** Slim, calm support strip shown above the header on every storefront page. */
export function EmergencyBanner() {
  return (
    <aside aria-label="Pharmacy support" className="bg-plum-600 text-white">
      <div className="container-page flex items-center justify-between gap-3 py-2 text-xs sm:text-[13px]">
        <p className="flex min-w-0 items-center gap-2">
          <BadgeCheck className="h-4 w-4 shrink-0 text-plum-200" aria-hidden="true" />
          <span className="truncate"><span className="font-semibold">Licensed pharmacy</span><span className="hidden sm:inline"> · Pharmacists available 24/7</span></span>
          <span className="hidden items-center gap-1.5 text-white/85 lg:inline-flex"><Truck className="ml-3 h-4 w-4" aria-hidden="true" />Delivery across Lusaka &amp; pickup at 3 branches</span>
        </p>
        <div className="flex shrink-0 items-center gap-4 font-semibold">
          <a href={`tel:${site.phone}`} className="inline-flex items-center gap-1.5 hover:text-plum-100">
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{site.phoneDisplay}</span>
            <span className="sm:hidden">Call</span>
          </a>
          <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-plum-100">
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> WhatsApp
          </a>
        </div>
      </div>
    </aside>
  );
}
