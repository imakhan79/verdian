import { ArrowUpRight, Quote } from "lucide-react";
import { SectionHeader } from "./SectionHeader";

const CASES = [
  {
    company: "Corvane Systems",
    industry: "Enterprise software · 9,000 employees",
    metric: "42%",
    metricLabel: "faster deal cycles",
    secondary: [
      ["3.1x", "pipeline coverage"],
      ["11 wks", "to go-live"],
    ],
    quote:
      "Veridian's agents now prepare every renewal before a rep even opens the account. Our team finally sells instead of reconciling spreadsheets.",
    person: "Amara Okafor",
    role: "Chief Revenue Officer",
  },
  {
    company: "Teraform Industrial",
    industry: "Global manufacturing · 22 plants",
    metric: "$4.8M",
    metricLabel: "saved annually",
    secondary: [
      ["-37%", "unplanned downtime"],
      ["96%", "first-time fix rate"],
    ],
    quote:
      "Connecting plant telemetry to our dealer network in one platform changed service from reactive to predictive in a single quarter.",
    person: "Lukas Brenner",
    role: "SVP, Global Service Operations",
  },
  {
    company: "Arclight Bank",
    industry: "Financial services · 14 markets",
    metric: "71%",
    metricLabel: "faster client onboarding",
    secondary: [
      ["100%", "decisions audit-traced"],
      ["0", "regulatory findings"],
    ],
    quote:
      "We automated KYC without trading away control. Every agent action has a documented reason our regulators can read.",
    person: "Priya Raman",
    role: "Chief Operating Officer",
  },
];

export function CustomerProofSection() {
  return (
    <section id="customers" className="relative scroll-mt-20 overflow-hidden bg-pine py-24 lg:py-32">
      <div aria-hidden className="bg-grid absolute inset-0 opacity-[0.12] invert" />
      <div aria-hidden className="absolute -bottom-40 left-1/2 h-80 w-[70rem] -translate-x-1/2 rounded-full bg-terracotta/15 blur-3xl" />
      <div className="relative container-page">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeader
            align="left"
            dark
            eyebrow="Customer outcomes"
            title="Measured in quarters, not years."
            body="The world's most demanding operators run on Veridian. Here's what changed when they did."
          />
          <dl className="grid grid-cols-3 gap-8 border-t border-white/15 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
            {[
              ["12,000+", "enterprises"],
              ["$1.9T", "revenue managed"],
              ["4.2B", "agent actions / yr"],
            ].map(([v, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="display text-2xl text-alabaster sm:text-3xl">{v}</dd>
                <dd className="mt-1 text-xs text-alabaster/60">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <ul className="mt-16 grid gap-5 lg:grid-cols-3">
          {CASES.map((c) => (
            <li
              key={c.company}
              className="group flex flex-col rounded-2xl border border-white/12 bg-white/[0.06] p-8 backdrop-blur-sm transition-colors duration-300 hover:border-white/25 hover:bg-white/[0.09]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-bold text-alabaster">{c.company}</p>
                  <p className="text-xs text-alabaster/55">{c.industry}</p>
                </div>
                <Quote className="size-6 shrink-0 text-terracotta" aria-hidden />
              </div>

              <p className="mt-8 display text-6xl text-alabaster">{c.metric}</p>
              <p className="mt-1 text-lg font-semibold text-terracotta-50">{c.metricLabel}</p>

              <dl className="mt-6 grid grid-cols-2 gap-3">
                {c.secondary.map(([v, l]) => (
                  <div key={l} className="rounded-brand bg-white/[0.06] px-3 py-2.5">
                    <dt className="sr-only">{l}</dt>
                    <dd className="font-display text-lg font-bold text-alabaster">{v}</dd>
                    <dd className="text-[11px] text-alabaster/55">{l}</dd>
                  </div>
                ))}
              </dl>

              <blockquote className="mt-8 flex-1 border-t border-white/12 pt-6 text-[15px] leading-relaxed text-alabaster/80">
                “{c.quote}”
              </blockquote>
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
              <a
                href="#get-started"
                className="mt-8 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-alabaster underline-offset-4 hover:text-terracotta hover:underline"
              >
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
