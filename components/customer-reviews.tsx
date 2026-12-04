import { BadgeCheck, Star } from "lucide-react";
import { listReviews } from "@/lib/backend";

export async function CustomerReviews() {
  const reviews = await listReviews(undefined, 3).catch(() => []);
  if (reviews.length === 0) return null;

  return (
    <section className="container-page py-12 sm:py-16">
      <p className="eyebrow">Customer reviews</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl">What our customers say</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {reviews.map((review) => (
          <figure key={review.id} className="card flex flex-col p-5">
            <div className="flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
              {Array.from({ length: 5 }, (_, index) => (
                <Star key={index} className={index < review.rating ? "h-4 w-4 fill-amber-400 text-amber-400" : "h-4 w-4 text-sand-300"} aria-hidden="true" />
              ))}
            </div>
            <blockquote className="mt-3 flex-1 text-[15px] leading-7 text-ink-900">&ldquo;{review.comment}&rdquo;</blockquote>
            {review.verifiedPurchase ? (
              <figcaption className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <BadgeCheck className="h-4 w-4" aria-hidden="true" /> Verified purchase
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    </section>
  );
}
