import type { ReactNode } from "react";
import { AccountNav } from "@/components/account-nav";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

type AccountShellProps = {
  title: string;
  description?: string;
  breadcrumbs: { label: string; href?: string }[];
  showNav?: boolean;
  children: ReactNode;
};

export function AccountShell({ title, description, breadcrumbs, showNav = true, children }: AccountShellProps) {
  return (
    <div className="min-h-screen bg-sand-50/60 text-ink-950">
      <SiteHeader />
      <main id="content" className="container-page py-6 sm:py-8">
        <PageBreadcrumbs items={breadcrumbs} />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm text-ink-700 sm:text-base">{description}</p> : null}
        {showNav ? <div className="mt-5"><AccountNav /></div> : null}
        <div className="mt-6">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}
