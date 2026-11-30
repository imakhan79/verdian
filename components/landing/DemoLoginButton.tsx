"use client";

import { useFormStatus } from "react-dom";
import { LoaderCircle, MousePointerClick } from "lucide-react";
import { signInDemo } from "@/app/login/actions";

type Variant = "outline" | "link" | "hero";

const VARIANT_CLASS: Record<Variant, string> = {
  outline:
    "inline-flex h-11 w-full items-center justify-center gap-2 rounded-brand border border-pine/25 bg-pine-50 px-5 text-[15px] font-semibold text-pine transition-colors hover:border-pine hover:bg-pine-100",
  link: "inline-flex items-center gap-1.5 text-sm font-semibold text-pine underline-offset-4 hover:text-terracotta hover:underline",
  hero: "inline-flex h-12 w-full items-center justify-center gap-2 rounded-brand border border-ink/15 bg-white/70 px-6 text-[15px] font-semibold text-ink transition-colors hover:border-pine hover:text-pine sm:w-auto",
};

function Inner({ label, variant }: { label: string; variant: Variant }) {
  const { pending } = useFormStatus();
  const Icon = pending ? LoaderCircle : MousePointerClick;
  const base = VARIANT_CLASS[variant];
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
  next = "/dashboard",
}: {
  label?: string;
  variant?: Variant;
  className?: string;
  /** Where to land after signing in (same-site path). */
  next?: string;
}) {
  return (
    <form action={signInDemo} className={className}>
      <input type="hidden" name="next" value={next} />
      <Inner label={label} variant={variant} />
    </form>
  );
}
