import { type ReactNode } from "react";
import { BadgeCheck, Lock, ShieldCheck } from "lucide-react";

type FormShellProps = {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
  topContent?: ReactNode;
  footer?: ReactNode;
};

const reassurances = [
  { icon: Lock, title: "Your details stay private", text: "Your account and health information are only used to process your orders." },
  { icon: ShieldCheck, title: "Secure payments", text: "Mobile money prompts go straight to your phone. We never see your PIN." },
  { icon: BadgeCheck, title: "Real pharmacists", text: "Every order is prepared by a licensed WeCure pharmacist." },
];

export function FormShell({ eyebrow, title, description, children, topContent, footer }: FormShellProps) {
  return (
    <div className="container-page grid gap-10 py-8 sm:py-14 lg:grid-cols-[minmax(0,28rem)_1fr] lg:items-start lg:justify-center lg:gap-16">
      <div className="mx-auto w-full max-w-md lg:mx-0">
        {topContent ? <div className="mb-6">{topContent}</div> : null}
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-ink-700 sm:text-base">{description}</p>
        <div className="mt-6 [&_button[type=submit]]:w-full [&_button[type=submit]]:h-12 [&_button[type=submit]]:text-base">{children}</div>
        {footer}
      </div>

      <aside className="hidden rounded-3xl bg-brand-50 p-8 lg:block">
        <p className="text-lg font-semibold text-ink-950">Why customers trust WeCure</p>
        <ul className="mt-6 space-y-6">
          {reassurances.map(({ icon: Icon, title: itemTitle, text }) => (
            <li key={itemTitle} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-sm"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <span>
                <span className="block font-semibold text-ink-950">{itemTitle}</span>
                <span className="mt-0.5 block text-sm leading-6 text-ink-700">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
