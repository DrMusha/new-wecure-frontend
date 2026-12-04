import { type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

type AuthMessageProps = {
  tone?: "success" | "error" | "neutral";
  children: ReactNode;
};

export function AuthMessage({ tone = "neutral", children }: AuthMessageProps) {
  const classes = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
    error: "border-red-200 bg-red-50 text-red-700",
    neutral: "border-sand-200 bg-sand-50 text-ink-800",
  }[tone];
  const Icon = tone === "success" ? CheckCircle2 : tone === "error" ? AlertCircle : Info;

  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${classes}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 leading-6 [&_a]:font-semibold [&_a]:underline">{children}</div>
    </div>
  );
}
