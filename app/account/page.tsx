import type { Metadata } from "next";
import { AccountDashboard } from "@/components/account-dashboard";
import { AccountShell } from "@/components/account-shell";

export const metadata: Metadata = {
  title: "My account",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <AccountShell title="My account" breadcrumbs={[{ label: "My account" }]}>
      <AccountDashboard />
    </AccountShell>
  );
}
