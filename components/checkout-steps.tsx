import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type CheckoutStepsProps = {
  current: "bag" | "delivery" | "payment" | "pay" | "done";
};

const steps = [
  { id: "bag", label: "Bag" },
  { id: "delivery", label: "Delivery" },
  { id: "payment", label: "Review" },
  { id: "pay", label: "Payment" },
] as const;

const order = { bag: 0, delivery: 1, payment: 2, pay: 3, done: 4 } as const;

export function CheckoutSteps({ current }: CheckoutStepsProps) {
  const activeIndex = order[current];

  return (
    <nav aria-label="Checkout progress">
      <ol className="flex items-center">
        {steps.map((step, index) => {
          const isActive = index === activeIndex;
          const isComplete = index < activeIndex;
          return (
            <li key={step.id} className={cn("flex items-center", index < steps.length - 1 && "flex-1")}>
              <span className="flex items-center gap-2" aria-current={isActive ? "step" : undefined}>
                <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold", isComplete ? "bg-brand-600 text-white" : isActive ? "bg-brand-600 text-white ring-4 ring-brand-100" : "bg-sand-200 text-ink-700")}>
                  {isComplete ? <Check className="h-4 w-4" aria-hidden="true" /> : index + 1}
                </span>
                <span className={cn("text-xs font-medium sm:text-sm", isActive ? "text-ink-950" : "text-ink-700", !isActive && "hidden sm:inline")}>{step.label}</span>
              </span>
              {index < steps.length - 1 ? <span className={cn("mx-2 h-0.5 flex-1 rounded sm:mx-3", isComplete ? "bg-brand-600" : "bg-sand-200")} aria-hidden="true" /> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
