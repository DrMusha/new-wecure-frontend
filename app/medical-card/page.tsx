import type { Metadata } from "next";
import { AccountShell } from "@/components/account-shell";
import { MedicalCardClient } from "@/components/medical-card-client";

export const metadata: Metadata = {
  title: "Health card",
  robots: { index: false, follow: false },
};

export default function MedicalCardPage() {
  return (
    <AccountShell title="Your health card" description="A private record of your allergies, medication and readings, so our pharmacists can give you safer advice." breadcrumbs={[{ label: "My account", href: "/account" }, { label: "Health card" }]}>
      <MedicalCardClient />
    </AccountShell>
  );
}
