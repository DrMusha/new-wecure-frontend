import type { Metadata } from "next";
import { AccountShell } from "@/components/account-shell";
import { OrdersClient } from "@/components/orders-client";

export const metadata: Metadata = {
  title: "My orders",
  robots: { index: false, follow: false },
};

export default function OrdersPage() {
  return (
    <AccountShell title="My orders" description="Track payment and delivery for every order." breadcrumbs={[{ label: "My account", href: "/account" }, { label: "Orders" }]}>
      <OrdersClient />
    </AccountShell>
  );
}
