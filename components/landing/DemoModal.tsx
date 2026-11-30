"use client";

import { useActionState, useEffect, useRef } from "react";
import { ChevronDown, CircleAlert, CircleCheck, Clock3, ShieldCheck, Sparkles, X } from "lucide-react";
import { submitDemoRequest } from "@/app/actions/workspace";
import { SEAT_COUNTS, SEAT_COUNT_LABELS, USE_CASES, initialDemoState } from "@/lib/demo";
import { Field, Honeypot, SubmitButton, inputClass } from "./FormControls";
import type { DemoIntent } from "./DemoModalProvider";

const COPY: Record<DemoIntent, { title: string; body: string; cta: string }> = {
  demo: {
    title: "See Veridian One on your own data",
    body: "A solutions architect will run a live 30-minute walkthrough of AI voice agents, the agent console and your CRM + billing flows.",
    cta: "Request my demo",
  },
  trial: {
    title: "Start your 30-day Veridian One trial",
    body: "Get a provisioned contact center with a test number, AI voice agent, sample CRM data and guided onboarding.",
    cta: "Start free trial",
  },
};

export function DemoModal({ intent, onClose }: { intent: DemoIntent; onClose: () => void }) {
  const [state, formAction] = useActionState(submitDemoRequest, initialDemoState);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const copy = COPY[intent];

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    firstFieldRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([tabindex="-1"]), select, textarea',
      );
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus();
    };
  }, [onClose]);

  const err = state.fieldErrors;
  const v = state.values;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-fade-in bg-obsidian/55 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-modal-title"
        className="relative grid max-h-[92vh] w-full max-w-4xl animate-pop-in overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl md:grid-cols-[0.9fr_1.1fr]"
      >
        <aside className="relative hidden overflow-hidden bg-pine p-8 text-alabaster md:block">
          <div className="bg-grid absolute inset-0 opacity-20 [background-size:28px_28px]" aria-hidden />
          <div className="relative">
            <span className="eyebrow text-terracotta-50/80">Veridian One · 2026</span>
            <p className="mt-3 font-display text-2xl leading-tight font-bold tracking-[-0.02em]">
              One AI platform for the whole business.
            </p>
            <ul className="mt-8 space-y-5 text-sm">
              {[
                { icon: Sparkles, t: "Tailored to your stack", d: "We map Veridian to the systems you already run." },
                { icon: Clock3, t: "Answer in one business day", d: "No queues, no generic sales scripts." },
                { icon: ShieldCheck, t: "Security review included", d: "SOC 2, ISO 27001 and DPA pack on request." },
              ].map(({ icon: Icon, t, d }) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-semibold">{t}</span>
                    <span className="text-alabaster/70">{d}</span>
                  </span>
                </li>
              ))}
            </ul>
            <figure className="mt-10 rounded-brand border border-white/15 bg-white/5 p-4 text-sm">
              <blockquote className="text-alabaster/85">
                “We were live on three business units in eleven weeks. Nothing else we evaluated came close.”
              </blockquote>
              <figcaption className="mt-3 text-xs text-alabaster/60">COO, Halcyon Logistics</figcaption>
            </figure>
          </div>
        </aside>

        <div className="relative p-6 sm:p-8">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-alabaster hover:text-ink"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>

          {state.status === "success" ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center text-center" role="status">
              <span className="flex size-14 animate-pop-in items-center justify-center rounded-full bg-pine-50 text-pine">
                <CircleCheck className="size-7" aria-hidden />
              </span>
              <h2 id="demo-modal-title" className="mt-5 text-2xl font-bold tracking-[-0.02em] text-ink">
                Request received
              </h2>
              <p className="mt-2 max-w-sm text-[15px] text-ink-muted">{state.message}</p>
              <button
                type="button"
                onClick={onClose}
                className="mt-8 h-11 rounded-brand border border-stone px-5 text-sm font-semibold text-ink transition-colors hover:border-pine hover:text-pine"
              >
                Back to Veridian
              </button>
            </div>
          ) : (
            <>
              <h2 id="demo-modal-title" className="pr-10 text-2xl font-bold tracking-[-0.02em] text-ink">
                {copy.title}
              </h2>
              <p className="mt-2 text-[15px] text-ink-muted">{copy.body}</p>

              <form action={formAction} noValidate className="relative mt-6 grid gap-4">
                <input type="hidden" name="source" value="hero_modal" />
                <Honeypot />

                <Field id="dm-full_name" label="Full name" error={err.full_name}>
                  <input
                    ref={firstFieldRef}
                    id="dm-full_name"
                    name="full_name"
                    autoComplete="name"
                    defaultValue={v.full_name}
                    placeholder="Jordan Avery"
                    aria-invalid={Boolean(err.full_name)}
                    aria-describedby={err.full_name ? "dm-full_name-error" : undefined}
                    className={inputClass}
                  />
                </Field>
                <Field id="dm-work_email" label="Work email" error={err.work_email}>
                  <input
                    id="dm-work_email"
                    name="work_email"
                    type="email"
                    autoComplete="email"
                    defaultValue={v.work_email}
                    placeholder="jordan@company.com"
                    aria-invalid={Boolean(err.work_email)}
                    aria-describedby={err.work_email ? "dm-work_email-error" : undefined}
                    className={inputClass}
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="dm-company_name" label="Company" error={err.company_name}>
                    <input
                      id="dm-company_name"
                      name="company_name"
                      autoComplete="organization"
                      defaultValue={v.company_name}
                      placeholder="Acme Industries"
                      aria-invalid={Boolean(err.company_name)}
                      aria-describedby={err.company_name ? "dm-company_name-error" : undefined}
                      className={inputClass}
                    />
                  </Field>
                  <Field id="dm-agent_seat_count" label="Agent seats" error={err.agent_seat_count}>
                    <div className="relative">
                      <select
                        id="dm-agent_seat_count"
                        name="agent_seat_count"
                        defaultValue={v.agent_seat_count ?? ""}
                        aria-invalid={Boolean(err.agent_seat_count)}
                        aria-describedby={err.agent_seat_count ? "dm-agent_seat_count-error" : undefined}
                        className={`${inputClass} appearance-none pr-10`}
                      >
                        <option value="" disabled>
                          Select…
                        </option>
                        {SEAT_COUNTS.map((s) => (
                          <option key={s} value={s}>
                            {SEAT_COUNT_LABELS[s]}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
                    </div>
                  </Field>
                </div>
                <Field id="dm-primary_use_case" label="Primary use case" error={err.primary_use_case}>
                  <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Primary use case">
                    {USE_CASES.map((s) => (
                      <label
                        key={s}
                        className="flex cursor-pointer items-center gap-2 rounded-brand border border-stone px-3 py-2.5 text-[13px] font-medium text-ink transition-colors has-[:checked]:border-pine has-[:checked]:bg-pine-50 has-[:checked]:text-pine"
                      >
                        <input
                          type="radio"
                          name="primary_use_case"
                          value={s}
                          defaultChecked={(v.primary_use_case || "Full Contact Center + CRM") === s}
                          className="size-3.5 accent-[#0B3B2D]"
                        />
                        {s}
                      </label>
                    ))}
                  </div>
                </Field>

                {state.status === "error" && state.message && (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-brand border border-terracotta/30 bg-terracotta-50 px-3 py-2.5 text-sm text-terracotta-hover"
                  >
                    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                    {state.message}
                  </p>
                )}

                <SubmitButton pendingLabel="Submitting…" className="mt-1 w-full">
                  {copy.cta}
                </SubmitButton>
                <p className="text-center text-xs text-ink-subtle">
                  By submitting you agree to our Terms and acknowledge our Privacy Notice. No credit card required.
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
