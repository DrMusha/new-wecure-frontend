import type { Order } from "@/lib/backend";
import { stageLabel, stageTone, toneClasses } from "@/lib/order-status";
import { cn } from "@/lib/utils";

export function OrderStatusPill({ order, className }: { order: Order; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset", toneClasses[stageTone(order)], className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {stageLabel(order)}
    </span>
  );
}
