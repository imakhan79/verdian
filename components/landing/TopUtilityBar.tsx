"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { CURRENCIES, useCurrency, type CurrencyCode } from "./CurrencyContext";

export function TopUtilityBar() {
  const { currency, setCurrency } = useCurrency();
  return (
    <div className="bg-obsidian text-alabaster">
      <div className="container-page flex h-10 items-center gap-4 text-[13px]">
        <a href="#suite" className="group flex min-w-0 flex-1 items-center justify-center gap-2 sm:justify-start">
          <span className="hidden shrink-0 items-center gap-1 rounded-full bg-terracotta/15 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-terracotta uppercase sm:inline-flex">
            <Sparkles className="size-3" aria-hidden /> 2026
          </span>
          <span className="truncate">
            <span className="font-semibold">Veridian One 2026 Release:</span>{" "}
            <span className="text-alabaster/75">Autonomous AI Agents + Unified ERP &amp; CRM in one platform</span>
          </span>
          <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </a>
        <div className="hidden shrink-0 items-center rounded-md border border-white/12 p-0.5 sm:flex" role="radiogroup" aria-label="Currency">
          {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={currency === c}
              onClick={() => setCurrency(c)}
              className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors ${currency === c ? "bg-white/15 text-alabaster" : "text-alabaster/55 hover:text-alabaster"}`}
            >
              {CURRENCIES[c].label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
