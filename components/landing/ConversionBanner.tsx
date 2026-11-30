"use client";

import { useActionState } from "react";
import { CircleAlert, CircleCheck, Clock3, CreditCard, ShieldCheck } from "lucide-react";
import { submitDemo } from "@/app/actions/submitDemo";
import { initialDemoState } from "@/lib/demo";
import { Honeypot, SubmitButton } from "./FormControls";

const darkInput =
  "h-12 w-full rounded-brand border border-white/15 bg-white/[0.07] px-4 text-[15px] text-alabaster placeholder:text-alabaster/45 " +
  "outline-none transition-colors focus:border-terracotta focus:bg-white/10 aria-[invalid=true]:border-terracotta";

export function ConversionBanner() {
  const [state, formAction] = useActionState(submitDemo, initialDemoState);
  const err = state.fieldErrors;

  return (
    <section id="get-started" className="scroll-mt-20 bg-white py-20 lg:py-28">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[22px] bg-obsidian px-6 py-14 sm:px-12 lg:px-16 lg:py-20">
          <div aria-hidden className="bg-grid absolute inset-0 opacity-[0.1] invert" />
          <div aria-hidden className="absolute -top-32 -right-20 size-[28rem] rounded-full bg-pine/70 blur-3xl" />
          <div aria-hidden className="absolute -bottom-40 -left-20 size-[22rem] rounded-full bg-terracotta/20 blur-3xl" />

          <div className="relative grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="eyebrow text-terracotta">Get started</p>
              <h2 className="mt-4 display text-4xl leading-[1.05] text-alabaster sm:text-5xl">
                Put autonomous revenue to work this quarter.
              </h2>
              <p className="mt-5 max-w-lg text-lg text-alabaster/70">
                Tell us where to send it and we&apos;ll build a personalised walkthrough of Veridian on a workspace modelled
                after your business.
              </p>
            </div>

            <div className="lg:col-span-6">
              {state.status === "success" ? (
                <div role="status" className="animate-pop-in rounded-2xl border border-white/15 bg-white/[0.06] p-8 backdrop-blur">
                  <span className="flex size-12 items-center justify-center rounded-full bg-pine text-alabaster">
                    <CircleCheck className="size-6" aria-hidden />
                  </span>
                  <p className="mt-5 font-display text-2xl font-bold text-alabaster">You&apos;re all set.</p>
                  <p className="mt-2 text-alabaster/70">{state.message}</p>
                </div>
              ) : (
                <form action={formAction} noValidate className="relative rounded-2xl border border-white/12 bg-white/[0.04] p-5 backdrop-blur sm:p-6">
                  <input type="hidden" name="source" value="cta_banner" />
                  <Honeypot />
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="flex-1">
                      <label htmlFor="cb-email" className="sr-only">
                        Work email
                      </label>
                      <input
                        id="cb-email"
                        name="work_email"
                        type="email"
                        autoComplete="email"
                        placeholder="Work email"
                        defaultValue={state.values.work_email}
                        aria-invalid={Boolean(err.work_email)}
                        aria-describedby={err.work_email ? "cb-email-error" : undefined}
                        className={darkInput}
                      />
                      {err.work_email && (
                        <p id="cb-email-error" className="mt-1.5 text-xs text-terracotta-50">
                          {err.work_email}
                        </p>
                      )}
                    </div>
                    <div className="flex-1">
                      <label htmlFor="cb-company" className="sr-only">
                        Company name
                      </label>
                      <input
                        id="cb-company"
                        name="company_name"
                        autoComplete="organization"
                        placeholder="Company name"
                        defaultValue={state.values.company_name}
                        aria-invalid={Boolean(err.company_name)}
                        aria-describedby={err.company_name ? "cb-company-error" : undefined}
                        className={darkInput}
                      />
                      {err.company_name && (
                        <p id="cb-company-error" className="mt-1.5 text-xs text-terracotta-50">
                          {err.company_name}
                        </p>
                      )}
                    </div>
                  </div>
                  <SubmitButton pendingLabel="Sending…" className="mt-3 h-12 w-full">
                    Get my personalised demo
                  </SubmitButton>

                  {state.status === "error" && state.message && !err.work_email && !err.company_name && (
                    <p role="alert" className="mt-3 flex items-start gap-2 text-sm text-terracotta-50">
                      <CircleAlert className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden />
                      {state.message}
                    </p>
                  )}

                  <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-alabaster/60">
                    <li className="flex items-center gap-1.5">
                      <Clock3 className="size-3.5" aria-hidden /> Reply within 1 business day
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CreditCard className="size-3.5" aria-hidden /> No credit card
                    </li>
                    <li className="flex items-center gap-1.5">
                      <ShieldCheck className="size-3.5" aria-hidden /> GDPR compliant
                    </li>
                  </ul>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
