"use client";

import { useId, useState } from "react";
import { Check, CircleCheck, Info, Minus } from "lucide-react";
import { useCurrency } from "./CurrencyContext";
import { OpenDemoButton } from "./DemoModalProvider";
import { SectionHeader } from "./SectionHeader";

// Illustrative list prices in USD. Veridian One bundles telephony, AI minutes, CRM, desk and billing per agent seat.
const VERIDIAN = { annual: 119, monthly: 139, includedMinutesPerSeat: 2000, overagePerMinute: 0.008 };
const STACK = {
  ccaasPerSeat: 110,
  crmPerSeat: 90,
  helpdeskPerSeat: 69,
  accountingPerFinanceSeat: 45,
  telephonyPerMinute: 0.013,
  aiVoicePerMinute: 0.09,
  integration: 2000,
};
const AI_SHARE = 0.4; // share of minutes handled by AI voice agents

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

export function InteractiveTcoCalculator() {
  const { format } = useCurrency();
  const [seats, setSeats] = useState(120);
  const [minutes, setMinutes] = useState(250_000);
  const [annual, setAnnual] = useState(true);
  const [compare, setCompare] = useState(true);

  const seatPrice = annual ? VERIDIAN.annual : VERIDIAN.monthly;
  const included = seats * VERIDIAN.includedMinutesPerSeat;
  const overage = Math.max(0, minutes - included) * VERIDIAN.overagePerMinute;
  const veridianMonthly = seats * seatPrice + overage;

  const financeSeats = Math.max(3, Math.round(seats * 0.05));
  const stackLines = [
    { label: "CCaaS / telephony seats", amount: STACK.ccaasPerSeat * seats },
    { label: "CRM licenses", amount: STACK.crmPerSeat * seats },
    { label: "Helpdesk licenses", amount: STACK.helpdeskPerSeat * seats },
    { label: `Accounting (${financeSeats} finance seats)`, amount: STACK.accountingPerFinanceSeat * financeSeats },
    { label: "Carrier minutes", amount: STACK.telephonyPerMinute * minutes },
    { label: "AI voice minutes", amount: STACK.aiVoicePerMinute * minutes * AI_SHARE },
    { label: "Integration platform (iPaaS)", amount: STACK.integration },
  ];
  const stackMonthly = stackLines.reduce((s, l) => s + l.amount, 0);
  const savingsYear = Math.max(0, (stackMonthly - veridianMonthly) * 12);
  const savingsPct = stackMonthly ? Math.max(0, Math.round((1 - veridianMonthly / stackMonthly) * 100)) : 0;

  return (
    <section id="pricing" className="scroll-mt-20 bg-white py-24 lg:py-32">
      <div className="container-page">
        <SectionHeader
          eyebrow="Total cost of ownership"
          title="One per-seat price. Telephony, AI, CRM and billing included."
          body="Stitching together a CCaaS, a CRM, a helpdesk and accounting means five contracts, five data silos and an integration bill. Model your contact center below."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-stone bg-alabaster p-6 sm:p-8 lg:col-span-5">
            <div className="space-y-8">
              <Slider label="Support & sales agent seats" value={seats} min={10} max={500} step={10} onChange={setSeats} display={`${seats} seats`} />
              <Slider label="Monthly voice / AI minutes" value={minutes} min={10_000} max={2_000_000} step={10_000} onChange={setMinutes} display={minutes >= 1_000_000 ? `${(minutes / 1_000_000).toFixed(2)}M` : `${Math.round(minutes / 1000)}K`} />
            </div>
            <div className="mt-8 space-y-3 border-t border-stone pt-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-ink">Billing</span>
                <div className="flex rounded-brand border border-stone bg-white p-1" role="radiogroup" aria-label="Billing period">
                  {[
                    { v: true, l: "Annual · save 14%" },
                    { v: false, l: "Monthly" },
                  ].map((o) => (
                    <button key={o.l} type="button" role="radio" aria-checked={annual === o.v} onClick={() => setAnnual(o.v)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${annual === o.v ? "bg-pine text-alabaster" : "text-ink-muted"}`}>
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span id="tco-compare" className="text-sm font-medium text-ink">Compare with separate tools</span>
                <button type="button" role="switch" aria-checked={compare} aria-labelledby="tco-compare" onClick={() => setCompare((c) => !c)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${compare ? "bg-emerald-500" : "bg-stone"}`}>
                  <span className={`inline-block size-5 rounded-full bg-white shadow transition-transform ${compare ? "translate-x-[22px]" : "translate-x-0.5"}`} />
                </button>
              </div>
            </div>
            <p className="mt-6 flex gap-2 text-xs text-ink-muted">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Illustrative estimate using typical list prices for separately licensed tools. Assumes {Math.round(AI_SHARE * 100)}% of minutes are handled by AI voice agents.
            </p>
          </div>

          <div className={`grid gap-6 lg:col-span-7 ${compare ? "md:grid-cols-2" : ""}`}>
            <div className="relative flex flex-col overflow-clip rounded-2xl bg-pine p-6 text-alabaster sm:p-8">
              <div aria-hidden className="bg-grid absolute inset-0 opacity-15 invert" />
              <div className="relative flex flex-1 flex-col">
                <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-amber-400 uppercase">Veridian One</p>
                <p className="mt-4 font-mono text-4xl font-semibold tracking-tight">{format(veridianMonthly)}</p>
                <p className="text-sm text-alabaster/65">per month · {format(seatPrice)} per seat{annual ? ", billed annually" : ""}</p>
                <ul className="mt-6 space-y-2.5 text-sm">
                  {["Cloud telephony, softphone & IVR", `${(VERIDIAN.includedMinutesPerSeat * seats).toLocaleString("en-US")} voice/AI minutes included`, "AI voice agents & real-time assist", "CRM, omnichannel desk & Books", "Wallboard, QA & WFM"].map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-400" aria-hidden /> {f}
                    </li>
                  ))}
                </ul>
                {overage > 0 && <p className="mt-4 font-mono text-xs text-alabaster/60">incl. {format(overage)} for minutes beyond your pool</p>}
                <div className="mt-auto pt-8">
                  <OpenDemoButton intent="trial" className="inline-flex h-11 w-full items-center justify-center rounded-brand bg-terracotta px-5 text-sm font-semibold text-white hover:bg-terracotta-hover">
                    Start free trial
                  </OpenDemoButton>
                </div>
              </div>
            </div>

            {compare && (
              <div className="flex animate-fade-up flex-col rounded-2xl border border-stone bg-white p-6 sm:p-8">
                <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-ink-subtle uppercase">Stitched-together stack</p>
                <p className="mt-4 font-mono text-4xl font-semibold tracking-tight text-ink line-through decoration-terracotta/60 decoration-2">{format(stackMonthly)}</p>
                <p className="text-sm text-ink-muted">per month across 5+ vendors</p>
                <ul className="mt-6 space-y-2 text-sm">
                  {stackLines.map((l) => (
                    <li key={l.label} className="flex items-center gap-2 text-ink-muted">
                      <Minus className="size-4 shrink-0 text-terracotta" aria-hidden />
                      <span className="flex-1">{l.label}</span>
                      <span className="font-mono text-xs text-ink">{format(l.amount)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-6">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-800">
                      <CircleCheck className="size-4" aria-hidden /> Annual savings
                    </p>
                    <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700">
                      {format(savingsYear)}
                      <span className="text-sm font-normal"> / year</span>
                    </p>
                    <p className="text-xs text-emerald-800/80">{savingsPct}% lower total cost of ownership</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
