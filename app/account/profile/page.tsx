import type { Metadata } from "next";
import { AccountShell } from "@/components/account-shell";
import { ProfileClient } from "@/components/account/profile-client";

export const metadata: Metadata = {
  title: "Profile & address",
  robots: { index: false, follow: false },
};

export default function ProfilePage() {
  return (
    <AccountShell title="Profile & address" description="Your sign-in details and the address we deliver to." breadcrumbs={[{ label: "My account", href: "/account" }, { label: "Profile & address" }]}>
      <ProfileClient />
    </AccountShell>
  );
}
