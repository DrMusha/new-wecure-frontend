import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthRegisterClient } from "@/components/auth-register-client";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a free WeCure Pharmacy account to order medicines, track deliveries and earn rewards.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-sand-50/60" />}>
      <AuthRegisterClient />
    </Suspense>
  );
}
