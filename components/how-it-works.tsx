import { CreditCard, PackageCheck, Search } from "lucide-react";
import { site } from "@/lib/site";

const steps = [
  { icon: Search, title: "Find your medicine", text: "Search by name or browse categories. Every product shows its pack size and price." },
  { icon: CreditCard, title: "Pay securely", text: `Pay with MTN, Airtel or Zamtel mobile money${site.cardPayments ? ", or by card" : ""}. You approve every payment yourself.` },
  { icon: PackageCheck, title: "Delivered or collected", text: "We deliver across Zambia, or you can collect from one of our branches. Track every order in your account." },
];

export function HowItWorks() {
  return (
    <section className="bg-sand-50 py-12 sm:py-16">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl">Your pharmacy order in three simple steps</h2>
        </div>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="card relative p-6">
              <span className="absolute right-5 top-5 text-4xl font-semibold text-sand-200" aria-hidden="true">{index + 1}</span>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <h3 className="mt-4 text-lg font-semibold text-ink-950">{title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-ink-700">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
