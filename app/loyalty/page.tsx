import type { Metadata } from "next";
import { AccountShell } from "@/components/account-shell";
import { RewardsClient } from "@/components/account/rewards-client";

export const metadata: Metadata = {
  title: "Rewards",
  description: "Earn WeCure Rewards credit on every delivered order.",
  robots: { index: false, follow: false },
};

export default function LoyaltyPage() {
  return (
    <AccountShell title="Rewards" description="Earn credit on every delivered order. It's free and automatic." breadcrumbs={[{ label: "My account", href: "/account" }, { label: "Rewards" }]}>
      <RewardsClient />
    </AccountShell>
  );
}
