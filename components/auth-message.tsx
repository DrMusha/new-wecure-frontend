"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type AuthMessageProps = {
  tone?: "success" | "error" | "neutral";
  /** Errors scroll into view when they appear. Turn off when the page moves to the field instead. */
  scroll?: boolean;
  children: ReactNode;
};

export function AuthMessage({ tone = "neutral", scroll = true, children }: AuthMessageProps) {
  const box = useRef<HTMLDivElement>(null);
  const text = typeof children === "string" ? children : null;

  useEffect(() => {
    if (tone === "error" && scroll) box.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [tone, scroll, text]);

  const classes = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
    error: "border-2 border-red-600 bg-red-50 text-base font-medium text-red-800 sm:text-sm",
    neutral: "border-sand-200 bg-sand-50 text-ink-800",
  }[tone];
  const Icon = tone === "success" ? CheckCircle2 : tone === "error" ? AlertCircle : Info;

  return (
    <div ref={box} role={tone === "error" ? "alert" : "status"} className={cn("flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm", classes)}>
      <Icon className={cn("shrink-0", tone === "error" ? "mt-0.5 h-5 w-5" : "mt-0.5 h-4 w-4")} aria-hidden="true" />
      <div className="min-w-0 leading-6 [&_a]:font-semibold [&_a]:underline">{children}</div>
    </div>
  );
}

/** The same message beside the field it is about. */
export function FieldError({ children }: { children: ReactNode }) {
  return (
    <p className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-red-700">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}
