"use client";

import { useFormStatus } from "react-dom";
import { ArrowRight, LoaderCircle } from "lucide-react";

export function Field({
  id,
  label,
  error,
  children,
  dark = false,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={`text-[13px] font-medium ${dark ? "text-alabaster/80" : "text-ink"}`}>
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className={`text-xs ${dark ? "text-terracotta-50" : "text-terracotta-hover"}`}>
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  "h-11 w-full rounded-brand border bg-white px-3.5 text-[15px] text-ink placeholder:text-ink-subtle " +
  "transition-colors outline-none focus:border-pine focus:ring-3 focus:ring-pine/15 " +
  "aria-[invalid=true]:border-terracotta aria-[invalid=true]:ring-terracotta/15 border-stone";

export function SubmitButton({ children, pendingLabel, className = "" }: { children: React.ReactNode; pendingLabel: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`group inline-flex h-11 items-center justify-center gap-2 rounded-brand bg-terracotta px-5 text-[15px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(224,90,54,0.7)] transition-all hover:bg-terracotta-hover disabled:cursor-wait disabled:opacity-80 ${className}`}
    >
      {pending ? (
        <>
          <LoaderCircle className="size-4 animate-spin" aria-hidden />
          {pendingLabel}
        </>
      ) : (
        <>
          {children}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </>
      )}
    </button>
  );
}

/** Hidden from humans and assistive tech; bots that fill every field reveal themselves. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
