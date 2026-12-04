import type { Metadata } from "next";
import { AccountShell } from "@/components/account-shell";
import { OrderDetailClient } from "@/components/order-detail-client";

export const metadata: Metadata = {
  title: "Order details",
  robots: { index: false, follow: false },
};

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  return (
    <AccountShell title="Order details" breadcrumbs={[{ label: "My account", href: "/account" }, { label: "Orders", href: "/orders" }, { label: "Order details" }]} showNav={false}>
      <OrderDetailClient orderId={orderId} />
    </AccountShell>
  );
}
