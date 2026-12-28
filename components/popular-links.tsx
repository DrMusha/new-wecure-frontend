import Link from "next/link";
import { getPopularLinks, type PopularLink } from "@/lib/backend";

/** Shown until staff save their own list in Admin → Front page. */
const defaultLinks = [
  { label: "Pain relief", href: "/products?search=pain" },
  { label: "Vitamins", href: "/products?search=vitamin" },
  { label: "Cold & flu", href: "/products?search=flu" },
  { label: "Baby care", href: "/products?search=baby" },
  { label: "Diabetes", href: "/products?search=diabet" },
];

function linkHref(link: PopularLink) {
  return `/${link.kind === "category" ? "categories" : "products"}/${encodeURIComponent(link.id)}`;
}

export async function PopularLinks() {
  const popular = await getPopularLinks().catch(() => null);
  const links = popular?.configured ? popular.items.map((item) => ({ label: item.label, href: linkHref(item) })) : defaultLinks;
  if (links.length === 0) return null;
  return (
    <div className="mt-4 flex gap-2 overflow-x-auto pb-1 scrollbar-none sm:flex-wrap sm:overflow-visible">
      <span className="shrink-0 self-center text-sm text-ink-700">Popular:</span>
      {links.map((item) => (
        <Link key={item.href} href={item.href} className="shrink-0 rounded-full border border-sand-200 bg-white px-3 py-1.5 text-sm font-medium text-ink-800 transition hover:border-brand-300 hover:text-brand-700">
          {item.label}
        </Link>
      ))}
    </div>
  );
}
