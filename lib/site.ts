export const site = {
  name: "WeCure Pharmacy",
  shortName: "WeCure",
  tagline: "Genuine medicines, delivered with care.",
  description:
    "Order genuine medicines, wellness and personal care products online from WeCure Pharmacy in Zambia. Licensed pharmacists, secure mobile money payments, and delivery across Zambia.",
  phone: "+260771230217",
  phoneDisplay: "+260 771 230 217",
  whatsapp: "https://wa.me/260771230217",
  email: "info@wecurepharmacy.com",
  hours: "Open 24 hours, every day",
  /** Card checkout is switched on with NEXT_PUBLIC_CARD_PAYMENTS_ENABLED=true. */
  cardPayments: process.env.NEXT_PUBLIC_CARD_PAYMENTS_ENABLED === "true",
  /**
   * Delivery prices for display before a quote. The backend quote is what the
   * customer pays; keep these in step with Admin → Settings → Delivery.
   */
  delivery: {
    serviceFee: 6,
    outsideLusakaRange: "K35 to K99",
    /** Shown after payment, for deliveries in Lusaka only. The payment email says the same. */
    lusakaPromise: "Your order will be delivered in less than 24 hours.",
  },
  provinces: ["Central", "Copperbelt", "Eastern", "Luapula", "Lusaka", "Muchinga", "Northern", "North-Western", "Southern", "Western"],
  /** Browser key for the delivery map, restricted to the site's domains in Google Cloud. */
  googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  /** Google sign-in shows only when this is set. The backend needs the same value as GOOGLE_CLIENT_ID. */
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "",
  branches: [
    { name: "Avondale", address: "Great East & Acacia Roads, Lusaka" },
    { name: "Chalala", address: "Joe Chibangu Road, next to Buffalo Park" },
    { name: "Cairo Road", address: "Provident House (collections only)" },
  ],
} as const;

export function getSiteUrl() {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    "http://localhost:3000";
  const url = raw.startsWith("http") ? raw : `https://${raw}`;
  return url.replace(/\/$/, "");
}

export function formatPrice(value: number | undefined | null) {
  const amount = Number(value ?? 0);
  return `ZMW ${amount.toLocaleString("en-ZM", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Opens a WhatsApp chat with the pharmacy asking for a product the search didn't find. */
export function whatsappProductRequest(term: string) {
  return `${site.whatsapp}?text=${encodeURIComponent(term ? `Hi WeCure, do you have ${term}?` : "Hi WeCure, I'm looking for a product.")}`;
}
