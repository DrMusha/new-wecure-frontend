import type { Order } from "@/lib/backend";

export type OrderStage = "to-pay" | "review" | "confirming" | "preparing" | "on-the-way" | "delivered" | "cancelled";
export type OrderGroup = "to-pay" | "in-progress" | "completed" | "cancelled";

const normalise = (value?: string) => (value || "").toLowerCase().replace(/[\s_-]/g, "");

export function isPickup(order: Order) {
  return order.deliveryMethod === "pickup" || order.deliveryClassification === "pickup";
}

export function isPaid(order: Order) {
  return order.payment?.status === "successful";
}

export function canPay(order: Order) {
  return getOrderStage(order) === "to-pay";
}

/** Maps the backend's order + payment state to the stage a customer understands. */
export function getOrderStage(order: Order): OrderStage {
  const status = normalise(order.status);
  if (status === "canceled" || status === "cancelled" || status === "failed") return "cancelled";
  if (status === "delivered" || status === "completed") return "delivered";
  if (status === "intransit" || status === "shipped" || status === "outfordelivery") return "on-the-way";
  if (status === "processing") return "preparing";
  if (isPaid(order)) return "confirming";
  if (order.requiresReview) return "review";
  if (order.payment?.status === "pending" || order.payment?.status === "initiated") return "confirming";
  if (order.paymentEligible === false) return "review";
  return "to-pay";
}

export function getOrderGroup(order: Order): OrderGroup {
  const stage = getOrderStage(order);
  if (stage === "to-pay") return "to-pay";
  if (stage === "delivered") return "completed";
  if (stage === "cancelled") return "cancelled";
  return "in-progress";
}

export function stageLabel(order: Order) {
  const pickup = isPickup(order);
  switch (getOrderStage(order)) {
    case "to-pay": return "Awaiting payment";
    case "review": return "Pharmacist review";
    case "confirming": return "Confirming payment";
    case "preparing": return "Preparing";
    case "on-the-way": return pickup ? "Ready for pickup" : "On the way";
    case "delivered": return pickup ? "Collected" : "Delivered";
    case "cancelled": return "Cancelled";
  }
}

export function stageHeadline(order: Order) {
  const pickup = isPickup(order);
  switch (getOrderStage(order)) {
    case "to-pay": return { title: "Pay to confirm your order", text: "We start preparing your order as soon as payment is confirmed." };
    case "review": return { title: "A pharmacist is reviewing your order", text: "We check prescription items before you pay. We will contact you if we need anything." };
    case "confirming": return { title: "Confirming your payment", text: "This usually takes a minute. We will update this page once it clears." };
    case "preparing": return { title: "We're preparing your order", text: pickup ? "We will let you know when it's ready to collect." : "A pharmacist is packing your items for delivery." };
    case "on-the-way": return pickup ? { title: "Ready for pickup", text: "Bring your order number when you collect it from the branch." } : { title: "Your order is on the way", text: "Keep your phone nearby so our rider can reach you." };
    case "delivered": return { title: pickup ? "Collected. Thank you!" : "Delivered. Thank you!", text: "We hope you feel better soon. You can rate your items below." };
    case "cancelled": return { title: "This order was cancelled", text: "If you were charged, contact us and we will sort it out." };
  }
}

export type StageTone = "amber" | "brand" | "emerald" | "red" | "plum";

export function stageTone(order: Order): StageTone {
  switch (getOrderStage(order)) {
    case "to-pay": return "amber";
    case "review": return "plum";
    case "delivered": return "emerald";
    case "cancelled": return "red";
    default: return "brand";
  }
}

export const toneClasses: Record<StageTone, string> = {
  amber: "bg-amber-50 text-amber-900 ring-amber-200",
  brand: "bg-brand-50 text-brand-800 ring-brand-200",
  emerald: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  red: "bg-red-50 text-red-700 ring-red-200",
  plum: "bg-plum-50 text-plum-700 ring-plum-200",
};

/** Steps shown in the progress tracker, and how far along this order is (index of the current step). */
export function progressSteps(order: Order) {
  const pickup = isPickup(order);
  const steps = ["Placed", "Payment", "Preparing", pickup ? "Ready to collect" : "On the way", pickup ? "Collected" : "Delivered"];
  const current: Record<OrderStage, number> = {
    "to-pay": 1,
    review: 1,
    confirming: 1,
    preparing: 2,
    "on-the-way": 3,
    delivered: 4,
    cancelled: -1,
  };
  return { steps, current: current[getOrderStage(order)], done: getOrderStage(order) === "delivered" };
}

export function itemCount(order: Order) {
  return order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
}

export function itemSummary(order: Order, max = 2) {
  const items = order.items || [];
  const names = items.slice(0, max).map((item) => (item.quantity > 1 ? `${item.name} ×${item.quantity}` : item.name));
  const rest = items.length - max;
  return rest > 0 ? `${names.join(", ")} and ${rest} more` : names.join(", ");
}

export function formatOrderDate(date?: string, long = false) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: long ? "long" : "short", year: "numeric" });
}

export function orderLabel(order: Order) {
  return order.orderNumber || order.id.slice(-8).toUpperCase();
}

/** Deliveries in Lusaka have a promised time; other places are arranged by phone. */
export function isLusakaDelivery(order: Pick<Order, "deliveryMethod" | "deliveryClassification">) {
  return order.deliveryClassification === "lusaka" && order.deliveryMethod !== "pickup";
}
