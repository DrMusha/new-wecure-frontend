import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLoginClient } from "@/components/auth-login-client";
import { preloadGoogleSignIn } from "@/lib/google-sign-in";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to WeCure Pharmacy to track orders, reorder and manage your health card.",
};

export default function LoginPage() {
  preloadGoogleSignIn();
  return (
    <Suspense fallback={<div className="min-h-screen bg-sand-50/60" />}>
      <AuthLoginClient />
    </Suspense>
  );
}
