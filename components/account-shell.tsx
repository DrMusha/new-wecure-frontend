import type { ReactNode } from "react";
import { AccountNav } from "@/components/account-nav";
import { AccountGuard } from "@/components/account/account-guard";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

type AccountShellProps = {
  title: string;
  description?: string;
  breadcrumbs: { label: string; href?: string }[];
  /** Extra content beside the title, such as a button. */
  actions?: ReactNode;
  children: ReactNode;
};

export function AccountShell({ title, description, breadcrumbs, actions, children }: AccountShellProps) {
  return (
    <div className="min-h-screen bg-sand-50 text-ink-950">
      <SiteHeader />
      <main id="content" className="container-page py-5 sm:py-8">
        <PageBreadcrumbs items={breadcrumbs} />
        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-8">
          <aside className="hidden lg:block">
            <AccountSidebar />
          </aside>
          <div className="min-w-0">
            <AccountNav />
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between lg:mt-0">
              <div className="min-w-0">
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
                {description ? <p className="mt-1 max-w-2xl text-sm text-ink-700 sm:text-base">{description}</p> : null}
              </div>
              {actions ? <div className="shrink-0">{actions}</div> : null}
            </div>
            <div className="mt-5 sm:mt-6">
              <AccountGuard>{children}</AccountGuard>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
