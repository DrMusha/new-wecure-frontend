export const site = {
  name: "WeCure Pharmacy",
  shortName: "WeCure",
  tagline: "Genuine medicines, delivered with care.",
  description:
    "Order genuine medicines, wellness and personal care products online from WeCure Pharmacy in Zambia. Licensed pharmacists, secure mobile money payments, and delivery across Lusaka.",
  phone: "+260771230217",
  phoneDisplay: "+260 771 230 217",
  whatsapp: "https://wa.me/260771230217",
  email: "info@wecurepharmacy.com",
  hours: "Open 24 hours, every day",
  /** Card checkout is switched on with NEXT_PUBLIC_CARD_PAYMENTS_ENABLED=true. */
  cardPayments: process.env.NEXT_PUBLIC_CARD_PAYMENTS_ENABLED === "true",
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
