"use client";

import { useEffect, useRef } from "react";
import { CircleAlert, CircleCheck, Info, LoaderCircle, X, Zap } from "lucide-react";
import { useWorkspace } from "./WorkspaceProvider";

export const inputCls =
  "h-10 w-full rounded-brand border border-stone bg-white px-3 text-sm text-ink placeholder:text-ink-subtle outline-none transition-colors focus:border-pine focus:ring-3 focus:ring-pine/15";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "pine" | "outline" | "ghost" | "danger";
  size?: "sm" | "md";
  loading?: boolean;
};

export function Button({ variant = "outline", size = "md", loading, className = "", children, disabled, ...rest }: ButtonProps) {
  const variants = {
    primary: "bg-terracotta text-white hover:bg-terracotta-hover shadow-[0_6px_16px_-8px_rgba(224,90,54,0.8)]",
    pine: "bg-pine text-alabaster hover:bg-pine-800",
    outline: "border border-stone bg-white text-ink hover:border-pine hover:text-pine",
    ghost: "text-ink-muted hover:bg-alabaster hover:text-ink",
    danger: "border border-terracotta/30 bg-terracotta-50 text-terracotta-hover hover:bg-terracotta hover:text-white",
  }[variant];
  const sizes = size === "sm" ? "h-8 px-2.5 text-[13px] gap-1.5" : "h-10 px-4 text-sm gap-2";
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={`inline-flex shrink-0 items-center justify-center rounded-brand font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variants} ${sizes} ${className}`}
      {...rest}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

const PILL_TONES = {
  neutral: "bg-alabaster text-ink-muted border-stone",
  pine: "bg-pine-50 text-pine border-pine/15",
  terracotta: "bg-terracotta-50 text-terracotta-hover border-terracotta/20",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  mint: "bg-emerald-50 text-emerald-700 border-emerald-200",
  red: "bg-red-50 text-red-700 border-red-200",
  dark: "bg-obsidian text-alabaster border-obsidian",
} as const;

export type PillTone = keyof typeof PILL_TONES;

export function Pill({ tone = "neutral", children, className = "" }: { tone?: PillTone; children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${PILL_TONES[tone]} ${className}`}>
      {children}
    </span>
  );
}

/** AI-generated values use the amber accent so they're distinguishable from human input. */
export function AiBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-700">
      <Zap className="size-3" aria-hidden />
      {children}
    </span>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${checked ? "bg-emerald-500" : "bg-stone"}`}
    >
      <span className={`inline-block size-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-[22px]" : "translate-x-0.5"}`} />
    </button>
  );
}

function useDismiss(onClose: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("input, select, textarea, button")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [onClose, ref]);
}

export function Dialog({ title, description, onClose, children, wide }: { title: string; description?: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(onClose, ref);
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-fade-in bg-obsidian/50 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative max-h-[92vh] w-full animate-pop-in overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:rounded-2xl ${wide ? "max-w-2xl" : "max-w-lg"}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-[-0.01em] text-ink">{title}</h2>
            {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
          </div>
          <button type="button" onClick={onClose} className="flex size-8 items-center justify-center rounded-lg text-ink-muted hover:bg-alabaster" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

export function Drawer({ title, subtitle, onClose, children, width = "max-w-xl", dark }: { title: React.ReactNode; subtitle?: React.ReactNode; onClose: () => void; children: React.ReactNode; width?: string; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(onClose, ref);
  return (
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 animate-fade-in bg-obsidian/40" onClick={onClose} aria-hidden />
      <aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        className={`absolute inset-y-0 right-0 flex w-full ${width} animate-[slide-in_0.25s_cubic-bezier(0.2,0.7,0.2,1)] flex-col shadow-2xl ${dark ? "bg-obsidian text-alabaster" : "bg-white"}`}
      >
        <header className={`flex items-start justify-between gap-4 border-b px-6 py-5 ${dark ? "border-white/10" : "border-stone"}`}>
          <div className="min-w-0">
            <div className="text-lg font-bold tracking-[-0.01em]">{title}</div>
            {subtitle && <div className={`mt-0.5 text-sm ${dark ? "text-alabaster/60" : "text-ink-muted"}`}>{subtitle}</div>}
          </div>
          <button type="button" onClick={onClose} className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${dark ? "hover:bg-white/10" : "text-ink-muted hover:bg-alabaster"}`} aria-label="Close panel">
            <X className="size-4" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </aside>
    </div>
  );
}

export function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-medium text-ink">
      {children}
    </label>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-stone bg-white ${className}`}>{children}</section>;
}

export function EmptyState({ icon: Icon, title, body, action }: { icon: React.ComponentType<{ className?: string }>; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-alabaster text-ink-subtle">
        <Icon className="size-5" />
      </span>
      <p className="mt-4 font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-ink-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Toasts() {
  const { toasts, dismiss } = useWorkspace();
  return (
    <div className="pointer-events-none fixed right-4 bottom-20 z-[90] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
      {toasts.map((t) => {
        const Icon = t.tone === "error" ? CircleAlert : t.tone === "info" ? Info : CircleCheck;
        return (
          <div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            className={`pointer-events-auto flex animate-pop-in items-start gap-2.5 rounded-xl border p-3 text-sm shadow-lg ${
              t.tone === "error"
                ? "border-terracotta/30 bg-white text-terracotta-hover"
                : t.tone === "info"
                  ? "border-amber-200 bg-white text-ink"
                  : "border-stone bg-white text-ink"
            }`}
          >
            <Icon className={`mt-0.5 size-4 shrink-0 ${t.tone === "error" ? "" : t.tone === "info" ? "text-amber-600" : "text-emerald-600"}`} aria-hidden />
            <span className="flex-1">{t.text}</span>
            <button type="button" onClick={() => dismiss(t.id)} className="text-ink-subtle hover:text-ink" aria-label="Dismiss">
              <X className="size-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
