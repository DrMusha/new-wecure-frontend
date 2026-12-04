import Link from "next/link";
import { Info } from "lucide-react";

type SectionMessageProps = {
  title: string;
  description: string;
  action?: { href: string; label: string };
};

export function SectionMessage({ title, description, action }: SectionMessageProps) {
  return (
    <div className="card p-6 sm:p-8">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700"><Info className="h-5 w-5" aria-hidden="true" /></span>
      <h2 className="mt-4 text-xl font-semibold text-ink-950">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-ink-700">{description}</p>
      {action ? <Link href={action.href} className="btn-primary mt-5">{action.label}</Link> : null}
    </div>
  );
}
