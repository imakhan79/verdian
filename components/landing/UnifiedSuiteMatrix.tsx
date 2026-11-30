"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { APPS, CATEGORY_LABEL, type AppCategory } from "@/lib/content";
import { SectionHeader } from "./SectionHeader";

type Filter = "all" | AppCategory;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All Apps" },
  { id: "front", label: "Front-Office CRM" },
  { id: "back", label: "Back-Office ERP" },
  { id: "ai", label: "AI & Data" },
];

export function UnifiedSuiteMatrix() {
  const [filter, setFilter] = useState<Filter>("all");
  const apps = APPS.filter((a) => filter === "all" || a.category === filter);

  return (
    <section id="suite" className="scroll-mt-20 bg-alabaster py-24 lg:py-32">
      <div className="container-page">
        <SectionHeader
          eyebrow="The Veridian One suite"
          title={
            <>
              Twelve apps. One data layer.
              <br className="hidden sm:block" /> Zero integration tax.
            </>
          }
          body="Front-office CRM, back-office ERP and the AI layer share one customer graph, one permission model and one agent runtime. Adopt one app or all twelve."
        />

        <div role="tablist" aria-label="Filter apps" className="mx-auto mt-12 flex max-w-full gap-1 overflow-x-auto rounded-full border border-stone bg-white p-1.5 shadow-sm [scrollbar-width:none] sm:w-fit">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-all ${filter === f.id ? "bg-pine text-alabaster shadow-md" : "text-ink-muted hover:bg-alabaster hover:text-ink"}`}
            >
              {f.label}
              <span className={`font-mono text-[11px] ${filter === f.id ? "text-alabaster/70" : "text-ink-subtle"}`}>
                {f.id === "all" ? APPS.length : APPS.filter((a) => a.category === f.id).length}
              </span>
            </button>
          ))}
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {apps.map((a, i) => (
            <li
              key={`${filter}-${a.slug}`}
              style={{ animationDelay: `${i * 35}ms` }}
              className="group relative flex animate-fade-up flex-col overflow-hidden rounded-2xl border border-stone bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-pine/25 hover:shadow-[0_24px_48px_-28px_rgba(11,59,45,0.4)]"
            >
              <div className="flex items-start justify-between">
                <span className={`flex size-11 items-center justify-center rounded-brand ${a.badge}`}>
                  <a.icon className="size-5" aria-hidden />
                </span>
                <span className="font-mono text-[10px] font-semibold tracking-[0.1em] text-ink-subtle uppercase">{CATEGORY_LABEL[a.category]}</span>
              </div>
              <h3 className="mt-5 text-[17px] font-bold tracking-[-0.015em] text-ink">{a.name}</h3>
              <p className="mt-0.5 text-[13px] font-semibold text-terracotta-hover">{a.tagline}</p>
              <p className="mt-3 flex-1 text-[14px] leading-relaxed text-ink-muted">{a.description}</p>
              <a
                href={a.workspaceView ? `/dashboard?app=${a.workspaceView}` : "#get-started"}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-pine after:absolute after:inset-0 hover:text-terracotta"
                aria-label={a.workspaceView ? `Open ${a.name} in the live sandbox` : `Learn more about ${a.name}`}
              >
                {a.workspaceView ? "Live in the sandbox" : "Learn more"}
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </a>
              <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-terracotta transition-transform duration-300 group-hover:scale-x-100" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
