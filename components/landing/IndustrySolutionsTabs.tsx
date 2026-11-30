"use client";

import { useRef, useState } from "react";
import { ArrowRight, BadgeCheck, CircleCheck, Zap } from "lucide-react";
import { INDUSTRIES } from "@/lib/content";
import { SectionHeader } from "./SectionHeader";

export function IndustrySolutionsTabs() {
  const [index, setIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const ind = INDUSTRIES[index];

  const select = (i: number) => {
    const next = (i + INDUSTRIES.length) % INDUSTRIES.length;
    setIndex(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="industries" className="scroll-mt-20 bg-alabaster py-24 lg:py-32">
      <div className="container-page">
        <SectionHeader eyebrow="Industry solutions" title="Purpose-built for the way your industry runs." body="Pre-configured data models, compliance controls and agent workflows tuned to your sector's operating reality." />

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
          {INDUSTRIES.map((x, i) => (
            <button
              key={x.slug}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`ind-tab-${x.slug}`}
              aria-selected={i === index}
              aria-controls={`ind-panel-${x.slug}`}
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
              className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-all ${i === index ? "bg-pine text-alabaster shadow-md" : "text-ink-muted hover:bg-alabaster hover:text-ink"}`}
            >
              <x.icon className="size-4" aria-hidden />
              {x.label}
            </button>
          ))}
        </div>

        <div key={ind.slug} role="tabpanel" id={`ind-panel-${ind.slug}`} aria-labelledby={`ind-tab-${ind.slug}`} className="mt-12 grid animate-fade-up gap-6 lg:grid-cols-12">
          <div className="flex flex-col rounded-2xl border border-stone bg-white p-8 lg:col-span-7 lg:p-10">
            <span className="flex size-12 items-center justify-center rounded-brand bg-pine-50 text-pine">
              <ind.icon className="size-6" aria-hidden />
            </span>
            <h3 className="mt-6 display text-3xl leading-tight text-ink sm:text-[2.1rem]">{ind.headline}</h3>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-muted">{ind.body}</p>

            <ul className="mt-7 flex flex-wrap gap-2" aria-label="Compliance coverage">
              {ind.compliance.map((c) => (
                <li key={c} className="flex items-center gap-1.5 rounded-full border border-pine/15 bg-pine-50 px-3 py-1.5 text-[13px] font-semibold text-pine">
                  <BadgeCheck className="size-4" aria-hidden />
                  {c}
                </li>
              ))}
            </ul>

            <div className="min-h-10 flex-1" aria-hidden />
            <dl className="grid grid-cols-3 gap-4 border-t border-stone pt-8">
              {ind.kpis.map((k) => (
                <div key={k.label}>
                  <dt className="sr-only">{k.label}</dt>
                  <dd className="font-mono text-2xl font-semibold text-ink sm:text-3xl">{k.value}</dd>
                  <dd className="mt-1 text-xs text-ink-muted sm:text-sm">{k.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-obsidian p-8 text-alabaster lg:col-span-5">
            <div aria-hidden className="bg-grid absolute inset-0 opacity-[0.12] invert" />
            <div aria-hidden className="absolute -top-24 -right-24 size-64 rounded-full bg-pine blur-3xl" />
            <div className="relative">
              <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-amber-400 uppercase">Workflow preview</p>
              <div className="mt-5 flex items-center gap-2 rounded-brand border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm">
                <Zap className="size-4 shrink-0 text-emerald-400" aria-hidden />
                <span>
                  <span className="font-mono text-[11px] text-emerald-300">WHEN </span>
                  {ind.workflow.trigger}
                </span>
              </div>
              <ol className="mt-3 space-y-3">
                {ind.workflow.steps.map((s, i) => (
                  <li key={s} className="flex animate-fade-up gap-3 rounded-brand border border-white/10 bg-white/[0.05] p-3.5" style={{ animationDelay: `${120 + i * 90}ms` }}>
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-terracotta font-mono text-[11px] font-bold">{i + 1}</span>
                    <span className="text-sm">{s}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-5 flex items-center gap-2 text-sm text-alabaster/80">
                <CircleCheck className="size-4 shrink-0 text-emerald-400" aria-hidden />
                {ind.workflow.outcome}
              </p>
              <a href="#get-started" className="group mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-alabaster hover:text-terracotta">
                Get the {ind.label} blueprint
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
