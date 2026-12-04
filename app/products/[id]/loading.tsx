import { SiteHeader } from "@/components/site-header";

export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <div className="container-page py-6 sm:py-8" aria-busy="true" aria-label="Loading product">
        <div className="h-4 w-48 animate-pulse rounded bg-sand-100" />
        <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="aspect-square animate-pulse rounded-2xl bg-sand-100" />
          <div>
            <div className="h-4 w-24 animate-pulse rounded bg-sand-100" />
            <div className="mt-3 h-9 w-4/5 animate-pulse rounded bg-sand-100" />
            <div className="mt-6 h-9 w-32 animate-pulse rounded bg-sand-100" />
            <div className="mt-6 h-12 w-full animate-pulse rounded-full bg-sand-100" />
            <div className="mt-6 h-40 w-full animate-pulse rounded-2xl bg-sand-100" />
          </div>
        </div>
      </div>
    </div>
  );
}
