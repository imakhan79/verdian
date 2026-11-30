"use client";

import { useFormStatus } from "react-dom";
import { LoaderCircle, MousePointerClick } from "lucide-react";
import { signInDemo } from "@/app/login/actions";

function Inner({ label, variant }: { label: string; variant: "outline" | "link" }) {
  const { pending } = useFormStatus();
  const Icon = pending ? LoaderCircle : MousePointerClick;
  const base =
    variant === "outline"
      ? "inline-flex h-11 w-full items-center justify-center gap-2 rounded-brand border border-pine/25 bg-pine-50 px-5 text-[15px] font-semibold text-pine transition-colors hover:border-pine hover:bg-pine-100"
      : "inline-flex items-center gap-1.5 text-sm font-semibold text-pine underline-offset-4 hover:text-terracotta hover:underline";
  return (
    <button type="submit" disabled={pending} className={`${base} disabled:cursor-wait disabled:opacity-80`}>
      <Icon className={`size-4 ${pending ? "animate-spin" : ""}`} aria-hidden />
      {pending ? "Opening demo workspace…" : label}
    </button>
  );
}

/** One click signs the visitor into the shared demo workspace and lands them on /dashboard. */
export function DemoLoginButton({
  label = "Try the live demo — one click",
  variant = "outline",
  className = "",
}: {
  label?: string;
  variant?: "outline" | "link";
  className?: string;
}) {
  return (
    <form action={signInDemo} className={className}>
      <Inner label={label} variant={variant} />
    </form>
  );
}
