"use client";

import { useRef, useState } from "react";
import { ArrowRight, BadgeCheck, CircleCheck } from "lucide-react";
import { INDUSTRIES } from "@/lib/content";
import { SectionHeader } from "./SectionHeader";

export function IndustryTabs() {
  const [index, setIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const industry = INDUSTRIES[index];

  const select = (i: number) => {
    const next = (i + INDUSTRIES.length) % INDUSTRIES.length;
    setIndex(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="industries" className="scroll-mt-20 bg-alabaster py-24 lg:py-32">
      <div className="container-page">
        <SectionHeader
          eyebrow="Industries"
          title="Purpose-built for the way your industry runs."
          body="Pre-configured data models, regulatory controls and agent playbooks, tuned for the operating realities of your sector."
        />

        <div
          role="tablist"
          aria-label="Industries"
          className="mx-auto mt-12 flex max-w-full gap-1 overflow-x-auto rounded-full border border-stone bg-white p-1.5 shadow-sm [scrollbar-width:none] sm:w-fit"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") select(index + 1);
            else if (e.key === "ArrowLeft") select(index - 1);
            else if (e.key === "Home") select(0);
            else if (e.key === "End") select(INDUSTRIES.length - 1);
          }}
        >
          {INDUSTRIES.map((ind, i) => (
            <button
              key={ind.slug}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`tab-${ind.slug}`}
              aria-selected={i === index}
              aria-controls={`panel-${ind.slug}`}
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
              className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                i === index ? "bg-pine text-alabaster shadow-md" : "text-ink-muted hover:bg-alabaster hover:text-ink"
              }`}
            >
              <ind.icon className="size-4" aria-hidden />
              {ind.label}
            </button>
          ))}
        </div>

        <div
          key={industry.slug}
          role="tabpanel"
          id={`panel-${industry.slug}`}
          aria-labelledby={`tab-${industry.slug}`}
          className="mt-12 grid animate-fade-up gap-6 lg:grid-cols-12"
        >
          <div className="flex flex-col rounded-2xl border border-stone bg-white p-8 lg:col-span-7 lg:p-10">
            <span className="flex size-12 items-center justify-center rounded-brand bg-pine-50 text-pine">
              <industry.icon className="size-6" aria-hidden />
            </span>
            <h3 className="mt-6 display text-3xl leading-tight text-ink sm:text-[2.1rem]">{industry.headline}</h3>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-muted">{industry.body}</p>

            <div className="mt-8">
              <p className="text-xs font-semibold tracking-wide text-ink-subtle uppercase">Compliance coverage</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {industry.compliance.map((c) => (
                  <li
                    key={c}
                    className="flex items-center gap-1.5 rounded-full border border-pine/15 bg-pine-50 px-3 py-1.5 text-[13px] font-semibold text-pine"
                  >
                    <BadgeCheck className="size-4" aria-hidden />
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-auto flex flex-col gap-6 pt-10 sm:flex-row sm:items-end sm:justify-between">
              <div className="border-l-4 border-terracotta pl-5">
                <p className="display text-5xl text-ink">{industry.kpi.value}</p>
                <p className="mt-1 font-semibold text-ink">{industry.kpi.label}</p>
                <p className="text-sm text-ink-muted">{industry.kpi.context}</p>
              </div>
              <a
                href="#get-started"
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta hover:text-terracotta-hover"
              >
                Explore {industry.label}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </a>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-obsidian p-8 text-alabaster lg:col-span-5">
            <div aria-hidden className="bg-grid absolute inset-0 opacity-[0.12] invert" />
            <div aria-hidden className="absolute -top-24 -right-24 size-64 rounded-full bg-pine blur-3xl" />
            <div className="relative">
              <p className="eyebrow text-terracotta">Solution preview</p>
              <p className="mt-3 font-display text-xl font-bold tracking-[-0.02em]">{industry.solution.title}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {industry.solution.modules.map((m) => (
                  <li key={m} className="rounded-md bg-white/10 px-2 py-1 text-[11px] font-semibold text-alabaster/85">
                    {m}
                  </li>
                ))}
              </ul>
              <ol className="mt-8 space-y-3">
                {industry.solution.steps.map((s, i) => (
                  <li
                    key={s.label}
                    className="flex animate-fade-up gap-3 rounded-brand border border-white/10 bg-white/[0.05] p-4 backdrop-blur"
                    style={{ animationDelay: `${120 + i * 90}ms` }}
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-terracotta text-[11px] font-bold">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">{s.label}</span>
                      <span className="block text-[13px] text-alabaster/60">{s.detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-6 flex items-center gap-1.5 text-[13px] text-alabaster/70">
                <CircleCheck className="size-4 text-terracotta" aria-hidden />
                Ships as a configurable template in Workflow Studio
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
