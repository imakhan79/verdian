"use client";

import { useActionState } from "react";
import { ArrowUpRight, ChevronDown, CircleAlert, CircleCheck, Clock3, CreditCard, Quote, ShieldCheck } from "lucide-react";
import { submitDemoRequest } from "@/app/actions/workspace";
import { SEAT_COUNTS, SEAT_COUNT_LABELS, USE_CASES, initialDemoState } from "@/lib/demo";
import { Honeypot, SubmitButton } from "./FormControls";
import { SectionHeader } from "./SectionHeader";

const CASES = [
  {
    company: "Northvale Retail",
    industry: "E-commerce · 1,400 stores · 220 agents",
    metric: "68%",
    metricLabel: "Tier-1 call deflection",
    secondary: [
      ["−52%", "WISMO contacts"],
      ["4.7/5", "CSAT"],
    ],
    quote: "Aria, our AI voice agent, now answers every order-status call. Our people only take the calls where empathy and judgment actually matter.",
    person: "Hana Lindqvist",
    role: "VP Customer Experience",
  },
  {
    company: "Arclight Bank",
    industry: "Financial services · 14 markets",
    metric: "41%",
    metricLabel: "drop in Average Handle Time",
    secondary: [
      ["100%", "calls QA-scored"],
      ["+32%", "promise-to-pay"],
    ],
    quote: "The screen-pop and real-time assist cards mean agents never put a customer on hold to look something up. Compliance gets a full transcript of every call.",
    person: "Priya Raman",
    role: "Chief Operating Officer",
  },
  {
    company: "Corvane Systems",
    industry: "Enterprise SaaS · 9,000 employees",
    metric: "3.4x",
    metricLabel: "SDR connect rate",
    secondary: [
      ["42%", "faster deal cycles"],
      ["5 → 1", "vendors consolidated"],
    ],
    quote: "A call marked Sale Closed moves the deal and sends the invoice before the rep hangs up. We retired our dialer, CRM and billing tools in one quarter.",
    person: "Amara Okafor",
    role: "Chief Revenue Officer",
  },
];

const darkInput =
  "h-12 w-full rounded-brand border border-white/15 bg-white/[0.07] px-4 text-[15px] text-alabaster placeholder:text-alabaster/45 " +
  "outline-none transition-colors focus:border-terracotta focus:bg-white/10 aria-[invalid=true]:border-terracotta";

export function CaseStudiesAndBottomCta() {
  return (
    <>
      <CaseStudies />
      <BottomCta />
    </>
  );
}

function CaseStudies() {
  return (
    <section id="customers" className="relative scroll-mt-20 overflow-clip bg-pine py-24 lg:py-32">
      <div aria-hidden className="bg-grid absolute inset-0 opacity-[0.12] invert" />
      <div aria-hidden className="absolute -bottom-40 left-1/2 h-80 w-[70rem] -translate-x-1/2 rounded-full bg-terracotta/15 blur-3xl" />
      <div className="relative container-page">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeader align="left" dark eyebrow="Customer ROI" title="Measured in seconds of handle time — and millions in savings." body="Contact centers that moved to Veridian One cut handle time, deflected Tier-1 calls to AI and connected every call to revenue." />
          <dl className="grid grid-cols-3 gap-8 border-t border-white/15 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
            {[
              ["68%", "Tier-1 call deflection"],
              ["−41%", "average handle time"],
              ["2.1B", "minutes / year"],
            ].map(([v, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="font-mono text-2xl font-semibold text-alabaster sm:text-3xl">{v}</dd>
                <dd className="mt-1 text-xs text-alabaster/60">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <ul className="mt-16 grid gap-5 lg:grid-cols-3">
          {CASES.map((c) => (
            <li key={c.company} className="group flex flex-col rounded-2xl border border-white/12 bg-white/[0.06] p-8 backdrop-blur-sm transition-colors duration-300 hover:border-white/25 hover:bg-white/[0.09]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-bold text-alabaster">{c.company}</p>
                  <p className="text-xs text-alabaster/55">{c.industry}</p>
                </div>
                <Quote className="size-6 shrink-0 text-terracotta" aria-hidden />
              </div>
              <p className="mt-8 font-mono text-6xl font-semibold tracking-tight text-alabaster">{c.metric}</p>
              <p className="mt-1 text-lg font-semibold text-terracotta-50">{c.metricLabel}</p>
              <dl className="mt-6 grid grid-cols-2 gap-3">
                {c.secondary.map(([v, l]) => (
                  <div key={l} className="rounded-brand bg-white/[0.06] px-3 py-2.5">
                    <dt className="sr-only">{l}</dt>
                    <dd className="font-mono text-lg font-semibold text-alabaster">{v}</dd>
                    <dd className="text-[11px] text-alabaster/55">{l}</dd>
                  </div>
                ))}
              </dl>
              <blockquote className="mt-8 flex-1 border-t border-white/12 pt-6 text-[15px] leading-relaxed text-alabaster/80">“{c.quote}”</blockquote>
              <div className="mt-6 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-alabaster font-display text-sm font-bold text-pine">
                  {c.person
                    .split(" ")
                    .map((p) => p[0])
                    .join("")}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-alabaster">{c.person}</span>
                  <span className="block text-xs text-alabaster/55">
                    {c.role}, {c.company.split(" ")[0]}
                  </span>
                </span>
              </div>
              <a href="#get-started" className="mt-8 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-alabaster underline-offset-4 hover:text-terracotta hover:underline">
                Read Case Study
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function BottomCta() {
  const [state, formAction] = useActionState(submitDemoRequest, initialDemoState);
  const err = state.fieldErrors;

  return (
    <section id="get-started" className="scroll-mt-20 bg-white py-20 lg:py-28">
      <div className="container-page">
        <div className="relative overflow-clip rounded-[22px] bg-obsidian px-6 py-14 sm:px-12 lg:px-16 lg:py-20">
          <div aria-hidden className="bg-grid absolute inset-0 opacity-[0.1] invert" />
          <div aria-hidden className="absolute -top-32 -right-20 size-[28rem] rounded-full bg-pine/70 blur-3xl" />
          <div aria-hidden className="absolute -bottom-40 -left-20 size-[22rem] rounded-full bg-terracotta/20 blur-3xl" />

          <div className="relative grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="eyebrow text-terracotta">Get started</p>
              <h2 className="mt-4 display text-4xl leading-[1.05] text-alabaster sm:text-5xl">Hear your AI voice agent answer your own number.</h2>
              <p className="mt-5 max-w-lg text-lg text-alabaster/70">
                Tell us where to send it. We&apos;ll provision a test number, an AI voice agent trained on your FAQs and a console with your queues — live in a day.
              </p>
            </div>

            <div className="lg:col-span-6">
              {state.status === "success" ? (
                <div role="status" className="animate-pop-in rounded-2xl border border-white/15 bg-white/[0.06] p-8 backdrop-blur">
                  <span className="flex size-12 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <CircleCheck className="size-6" aria-hidden />
                  </span>
                  <p className="mt-5 font-display text-2xl font-bold text-alabaster">You&apos;re all set.</p>
                  <p className="mt-2 text-alabaster/70">{state.message}</p>
                </div>
              ) : (
                <form action={formAction} noValidate className="relative space-y-3 rounded-2xl border border-white/12 bg-white/[0.04] p-5 backdrop-blur sm:p-6">
                  <input type="hidden" name="source" value="cta_banner" />
                  <Honeypot />
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="flex-1">
                      <label htmlFor="cta-email" className="sr-only">Work email</label>
                      <input id="cta-email" name="work_email" type="email" autoComplete="email" placeholder="Work email" defaultValue={state.values.work_email} aria-invalid={Boolean(err.work_email)} aria-describedby={err.work_email ? "cta-email-error" : undefined} className={darkInput} />
                      {err.work_email && <p id="cta-email-error" className="mt-1.5 text-xs text-terracotta-50">{err.work_email}</p>}
                    </div>
                    <div className="flex-1">
                      <label htmlFor="cta-company" className="sr-only">Company name</label>
                      <input id="cta-company" name="company_name" autoComplete="organization" placeholder="Company name" defaultValue={state.values.company_name} aria-invalid={Boolean(err.company_name)} aria-describedby={err.company_name ? "cta-company-error" : undefined} className={darkInput} />
                      {err.company_name && <p id="cta-company-error" className="mt-1.5 text-xs text-terracotta-50">{err.company_name}</p>}
                    </div>
                  </div>
                  <div className="relative">
                    <label htmlFor="cta-usecase" className="sr-only">Primary use case</label>
                    <select id="cta-usecase" name="primary_use_case" defaultValue={state.values.primary_use_case ?? "Full Contact Center + CRM"} className={`${darkInput} appearance-none pr-10`}>
                      {USE_CASES.map((u) => (
                        <option key={u} value={u} className="bg-obsidian">
                          Use case: {u}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-alabaster/60" aria-hidden />
                  </div>
                  <p className="font-mono text-[11px] text-alabaster/45">Typical deployments: {SEAT_COUNTS.map((s) => SEAT_COUNT_LABELS[s]).join(" · ")}</p>
                  <SubmitButton pendingLabel="Sending…" className="h-12 w-full">
                    Book my live demo
                  </SubmitButton>
                  {state.status === "error" && state.message && !err.work_email && !err.company_name && (
                    <p role="alert" className="flex items-start gap-2 text-sm text-terracotta-50">
                      <CircleAlert className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden />
                      {state.message}
                    </p>
                  )}
                  <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-[13px] text-alabaster/60">
                    <li className="flex items-center gap-1.5"><Clock3 className="size-3.5" aria-hidden /> Reply within 1 business day</li>
                    <li className="flex items-center gap-1.5"><CreditCard className="size-3.5" aria-hidden /> No credit card</li>
                    <li className="flex items-center gap-1.5"><ShieldCheck className="size-3.5" aria-hidden /> SOC 2 · HIPAA · PCI DSS</li>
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
