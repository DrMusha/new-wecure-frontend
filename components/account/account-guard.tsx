"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { getAuthToken } from "@/lib/session";

/** Sends signed-out visitors to sign in, then back to the page they wanted. */
export function AccountGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() || "/account";
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (getAuthToken()) {
      setAllowed(true);
      return;
    }
    router.replace(`/auth/login?next=${encodeURIComponent(pathname)}`);
  }, [pathname, router]);

  if (!allowed) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading your account">
        <div className="h-28 animate-pulse rounded-2xl bg-white" />
        <div className="h-48 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  return <>{children}</>;
}
