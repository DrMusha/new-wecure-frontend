import { Check } from "lucide-react";
import type { Order } from "@/lib/backend";
import { progressSteps } from "@/lib/order-status";
import { cn } from "@/lib/utils";

/** Horizontal tracker: Placed → Paid → Preparing → On the way → Delivered. */
export function OrderProgress({ order, compact = false }: { order: Order; compact?: boolean }) {
  const { steps, current, done } = progressSteps(order);
  if (current < 0) return null;

  return (
    <ol className="flex items-start" aria-label="Order progress">
      {steps.map((label, index) => {
        const complete = index < current || (done && index === current);
        const active = index === current && !done;
        return (
          <li key={label} className="relative flex flex-1 flex-col items-center text-center" aria-current={active ? "step" : undefined}>
            {index > 0 ? (
              <span className={cn("absolute right-1/2 top-3 h-0.5 w-full -translate-y-1/2", index <= current ? "bg-brand-600" : "bg-sand-200")} aria-hidden="true" />
            ) : null}
            <span
              className={cn(
                "relative z-10 flex h-6 w-6 items-center justify-center rounded-full text-[0.7rem] font-semibold",
                complete ? "bg-brand-600 text-white" : active ? "bg-white text-brand-700 ring-2 ring-brand-600" : "bg-white text-ink-700 ring-2 ring-sand-200",
              )}
            >
              {complete ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : active ? <span className="h-2 w-2 rounded-full bg-brand-600" /> : null}
            </span>
            <span className={cn("mt-2 px-0.5 leading-tight", compact ? "text-[0.7rem]" : "text-xs sm:text-sm", complete || active ? "font-semibold text-ink-950" : "text-ink-700")}>
              {label}
              <span className="sr-only">{complete ? " (done)" : active ? " (current step)" : ""}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
