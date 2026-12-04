import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

const methods = [
  { label: "MTN MoMo", className: "bg-[#ffcb05] text-ink-950" },
  { label: "Airtel Money", className: "bg-[#e40000] text-white" },
  { label: "Zamtel Kwacha", className: "bg-[#0f9d58] text-white" },
  { label: "Visa", className: "bg-[#1a1f71] text-white" },
  { label: "Mastercard", className: "bg-ink-950 text-white" },
];

export function PaymentBadges({ className, size = "sm" }: { className?: string; size?: "sm" | "xs" }) {
  return (
    <ul aria-label="Accepted payment methods" className={cn("flex flex-wrap gap-1.5", className)}>
      {methods.filter((method) => site.cardPayments || !["Visa", "Mastercard"].includes(method.label)).map((method) => (
        <li key={method.label} className={cn("rounded-md font-bold tracking-tight", size === "xs" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-1 text-[11px]", method.className)}>
          {method.label}
        </li>
      ))}
    </ul>
  );
}
