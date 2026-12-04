import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthResetClient } from "@/components/auth-reset-client";

export const metadata: Metadata = {
  title: "Reset your password",
  robots: { index: false, follow: false },
};

export default function ResetPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-sand-50/60" />}>
      <AuthResetClient />
    </Suspense>
  );
}
