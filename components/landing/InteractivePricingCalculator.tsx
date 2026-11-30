"use client";

import { useId, useState } from "react";
import { Check, CircleCheck, Info, Minus } from "lucide-react";
import { useCurrency } from "./CurrencyContext";
import { OpenDemoButton } from "./DemoModalProvider";
import { SectionHeader } from "./SectionHeader";

// Illustrative list prices (USD per user per month) used for the comparison.
const VERIDIAN = { annual: 49, monthly: 59, includedActionsPerSeat: 500, overagePerAction: 0.02 };
const FRAGMENTED = [
  { label: "Standalone CRM", perSeat: 95 },
  { label: "Helpdesk / service desk", perSeat: 69 },
  { label: "Accounting & billing", perSeat: 45 },
  { label: "AI assistant add-on", perSeat: 40 },
];
const FRAGMENTED_ACTION_PRICE = 0.1;
const INTEGRATION_PLATFORM = 1500;

function Slider({ label, value, min, max, step, onChange, display }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; display: string }) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
        </label>
        <span className="font-mono text-lg font-semibold text-pine">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full accent-[#E05A36]"
        style={{ background: `linear-gradient(to right, #0B3B2D ${pct}%, #E2E0D8 ${pct}%)` }}
      />
      <div className="mt-1 flex justify-between font-mono text-[11px] text-ink-subtle">
        <span>{min.toLocaleString("en-US")}</span>
        <span>{max.toLocaleString("en-US")}</span>
      </div>
    </div>
  );
}

export function InteractivePricingCalculator() {
  const { format } = useCurrency();
  const [seats, setSeats] = useState(150);
  const [actions, setActions] = useState(200_000);
  const [annual, setAnnual] = useState(true);
  const [compare, setCompare] = useState(true);

  const seatPrice = annual ? VERIDIAN.annual : VERIDIAN.monthly;
  const included = seats * VERIDIAN.includedActionsPerSeat;
  const overage = Math.max(0, actions - included) * VERIDIAN.overagePerAction;
  const veridianMonthly = seats * seatPrice + overage;

  const fragmentedLines = [
    ...FRAGMENTED.map((f) => ({ label: f.label, amount: f.perSeat * seats })),
    { label: "Metered AI actions", amount: actions * FRAGMENTED_ACTION_PRICE },
    { label: "Integration platform (iPaaS)", amount: INTEGRATION_PLATFORM },
  ];
  const fragmentedMonthly = fragmentedLines.reduce((s, l) => s + l.amount, 0);
  const savingsYear = (fragmentedMonthly - veridianMonthly) * 12;
  const savingsPct = fragmentedMonthly ? Math.round((1 - veridianMonthly / fragmentedMonthly) * 100) : 0;

  return (
    <section id="pricing" className="scroll-mt-20 bg-white py-24 lg:py-32">
      <div className="container-page">
        <SectionHeader
          eyebrow="Pricing"
          title="One all-inclusive price. Every app, every agent."
          body="Buying CRM, helpdesk, accounting and AI separately means four contracts, four data silos and an integration bill. Model your team below."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-stone bg-alabaster p-6 sm:p-8 lg:col-span-5">
            <div className="space-y-8">
              <Slider label="Team seats" value={seats} min={10} max={1000} step={10} onChange={setSeats} display={`${seats.toLocaleString("en-US")} users`} />
              <Slider label="Monthly AI agent actions" value={actions} min={0} max={2_000_000} step={10_000} onChange={setActions} display={actions >= 1_000_000 ? `${(actions / 1_000_000).toFixed(1)}M` : `${Math.round(actions / 1000)}K`} />
            </div>

            <div className="mt-8 space-y-3 border-t border-stone pt-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-ink">Billing</span>
                <div className="flex rounded-brand border border-stone bg-white p-1" role="radiogroup" aria-label="Billing period">
                  {[
                    { v: true, l: "Annual · save 17%" },
                    { v: false, l: "Monthly" },
                  ].map((o) => (
                    <button key={o.l} type="button" role="radio" aria-checked={annual === o.v} onClick={() => setAnnual(o.v)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${annual === o.v ? "bg-pine text-alabaster" : "text-ink-muted"}`}>
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex cursor-pointer items-center justify-between">
                <span className="text-sm font-medium text-ink">Compare with a fragmented stack</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={compare}
                  onClick={() => setCompare((c) => !c)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${compare ? "bg-emerald-500" : "bg-stone"}`}
                >
                  <span className="sr-only">Compare with a fragmented stack</span>
                  <span className={`inline-block size-5 rounded-full bg-white shadow transition-transform ${compare ? "translate-x-[22px]" : "translate-x-0.5"}`} />
                </button>
              </label>
            </div>

            <p className="mt-6 flex gap-2 text-xs text-ink-muted">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Illustrative estimate. Comparison uses typical list prices for separately licensed tools; your quote may differ.
            </p>
          </div>

          <div className={`grid gap-6 lg:col-span-7 ${compare ? "md:grid-cols-2" : ""}`}>
            <div className="relative flex flex-col overflow-hidden rounded-2xl bg-pine p-6 text-alabaster sm:p-8">
              <div aria-hidden className="bg-grid absolute inset-0 opacity-15 invert" />
              <div className="relative flex flex-1 flex-col">
                <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-amber-400 uppercase">Veridian One All-Inclusive</p>
                <p className="mt-4 font-mono text-4xl font-semibold tracking-tight">{format(veridianMonthly)}</p>
                <p className="text-sm text-alabaster/65">
                  per month · {format(seatPrice)} per user{annual ? ", billed annually" : ""}
                </p>
                <ul className="mt-6 space-y-2.5 text-sm">
                  {["All 12 apps on one data layer", `${(VERIDIAN.includedActionsPerSeat * seats).toLocaleString("en-US")} AI actions included`, "Autonomous agents & Co-Pilot", "Flow Automator & 400+ connectors", "SSO, audit trails & data residency"].map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-400" aria-hidden /> {f}
                    </li>
                  ))}
                </ul>
                {overage > 0 && <p className="mt-4 font-mono text-xs text-alabaster/60">incl. {format(overage)} for actions beyond your pool</p>}
                <OpenDemoButton intent="trial" className="mt-8 inline-flex h-11 items-center justify-center rounded-brand bg-terracotta px-5 text-sm font-semibold text-white hover:bg-terracotta-hover">
                  Start free trial
                </OpenDemoButton>
              </div>
            </div>

            {compare && (
              <div className="flex animate-fade-up flex-col rounded-2xl border border-stone bg-white p-6 sm:p-8">
                <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-ink-subtle uppercase">Fragmented stack</p>
                <p className="mt-4 font-mono text-4xl font-semibold tracking-tight text-ink line-through decoration-terracotta/60 decoration-2">{format(fragmentedMonthly)}</p>
                <p className="text-sm text-ink-muted">per month across 5+ vendors</p>
                <ul className="mt-6 space-y-2.5 text-sm">
                  {fragmentedLines.map((l) => (
                    <li key={l.label} className="flex items-center gap-2 text-ink-muted">
                      <Minus className="size-4 shrink-0 text-terracotta" aria-hidden />
                      <span className="flex-1">{l.label}</span>
                      <span className="font-mono text-xs text-ink">{format(l.amount)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-800">
                    <CircleCheck className="size-4" aria-hidden /> You save with Veridian One
                  </p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700">{savingsYear > 0 ? format(savingsYear) : format(0)}<span className="text-sm font-normal"> / year</span></p>
                  <p className="text-xs text-emerald-800/80">{Math.max(0, savingsPct)}% lower total cost of ownership</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
