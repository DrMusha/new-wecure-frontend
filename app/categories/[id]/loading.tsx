import { LoadingProductCard } from "@/components/product-card";
import { SiteHeader } from "@/components/site-header";

export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <div className="container-page py-6 sm:py-8" aria-busy="true" aria-label="Loading products">
        <div className="h-4 w-32 animate-pulse rounded bg-sand-100" />
        <div className="mt-4 h-8 w-56 animate-pulse rounded bg-sand-100" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[15rem_1fr]">
          <div className="hidden space-y-2 lg:block">
            {Array.from({ length: 8 }, (_, index) => <div key={index} className="h-7 animate-pulse rounded bg-sand-100" />)}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => <LoadingProductCard key={index} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
