"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Bot, Building2, CircleCheck, Headset, KanbanSquare, LoaderCircle, ReceiptText, Sparkles, Zap } from "lucide-react";

const TABS = [
  { id: "agents", label: "AI Agent Studio", icon: Bot },
  { id: "c360", label: "Unified Customer 360", icon: Building2 },
  { id: "books", label: "Revenue & Books", icon: ReceiptText },
] as const;
type TabId = (typeof TABS)[number]["id"];

const AGENT_SCRIPT = [
  { name: "Nova", role: "SDR Prospecting", tasks: ["Enriching Corvane buying committee", "Sequencing 14 new leads", "Booking discovery call — Basalt"] },
  { name: "Atlas", role: "Tier-1 Support", tasks: ["Drafting reply for TCK-10482", "Resolved TCK-10471 (consent export)", "Triaging 3 new chat cases"] },
  { name: "Ledger", role: "Billing & Collections", tasks: ["Reminder sent for INV-2026-0502", "Reconciling 9 payments", "Drafting INV-2026-0541"] },
];

const EVENTS = [
  "deal.closed_won → invoice.create_draft · INV-2026-0541",
  "ticket.critical → ticket.ai_draft · TCK-10482",
  "invoice.overdue → payment_reminder · INV-2026-0502",
  "deal.created → sales.assign_sdr · Lumen Biotech",
  "invoice.paid → deal.create_renewal · Halcyon",
];

export function PlatformPreviewCard() {
  const [tab, setTab] = useState<TabId>("agents");
  const [tick, setTick] = useState(0);
  const pinned = useRef(false);

  useEffect(() => {
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      setTick(n);
      // Auto-advance through the tabs until the visitor picks one.
      if (!pinned.current && n % 4 === 0) {
        setTab((cur) => TABS[(TABS.findIndex((x) => x.id === cur) + 1) % TABS.length].id);
      }
    }, 1800);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      <div aria-hidden className="absolute -inset-6 rounded-[28px] bg-gradient-to-br from-pine/20 via-transparent to-terracotta/20 blur-2xl" />
      <div className="glass relative rounded-2xl p-3">
        <div className="flex items-center justify-between px-2 pt-1 pb-3">
          <div className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-stone" />
            <span className="size-2.5 rounded-full bg-stone" />
            <span className="size-2.5 rounded-full bg-stone" />
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-700">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative size-1.5 rounded-full bg-emerald-500" />
            </span>
            Live platform preview
          </span>
        </div>

        <div role="tablist" aria-label="Platform preview" className="grid grid-cols-3 gap-1 rounded-xl bg-alabaster p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`pv-tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`pv-panel-${t.id}`}
              onClick={() => {
                pinned.current = true;
                setTab(t.id);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[11.5px] font-semibold transition-all sm:text-xs ${tab === t.id ? "bg-white text-pine shadow-sm" : "text-ink-muted hover:text-ink"}`}
            >
              <t.icon className="hidden size-3.5 sm:block" aria-hidden />
              {t.label}
            </button>
          ))}
        </div>

        <div id={`pv-panel-${tab}`} role="tabpanel" aria-labelledby={`pv-tab-${tab}`} key={tab} className="mt-3 min-h-[360px] animate-fade-up">
          {tab === "agents" && <AgentsPanel tick={tick} />}
          {tab === "c360" && <Customer360Panel tick={tick} />}
          {tab === "books" && <BooksPanel tick={tick} />}
        </div>
      </div>

      <div className="glass absolute -bottom-6 -left-4 hidden items-center gap-2.5 rounded-xl px-3.5 py-2.5 sm:flex">
        <span className="flex size-8 items-center justify-center rounded-lg bg-amber-600 text-white">
          <Zap className="size-4" aria-hidden />
        </span>
        <span className="min-w-0">
          <span className="block text-[12px] font-semibold text-ink">Automation fired</span>
          <span className="block max-w-[220px] truncate font-mono text-[10.5px] text-ink-muted">{EVENTS[tick % EVENTS.length]}</span>
        </span>
      </div>
    </div>
  );
}

function AgentsPanel({ tick }: { tick: number }) {
  return (
    <div className="space-y-2.5">
      {AGENT_SCRIPT.map((a, i) => {
        const phase = (tick + i) % 3;
        return (
          <div key={a.name} className="flex items-center gap-3 rounded-xl border border-stone/80 bg-white p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-600 text-white">
              <Bot className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-semibold text-ink">{a.name}</span>
                <span className="text-[11px] text-ink-muted">{a.role}</span>
                <span className="ml-auto font-mono text-[11px] font-semibold text-ink tabular-nums">{(1284 + i * 3811 + tick * (i + 1)).toLocaleString("en-US")}</span>
              </div>
              <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11.5px] text-ink-muted">
                {phase === 1 ? <CircleCheck className="size-3 shrink-0 text-emerald-500" aria-hidden /> : <LoaderCircle className="size-3 shrink-0 animate-spin text-amber-600" aria-hidden />}
                {a.tasks[(tick + i) % a.tasks.length]}
              </p>
            </div>
          </div>
        );
      })}
      <div className="rounded-xl bg-obsidian p-3 font-mono text-[10.5px] leading-relaxed text-alabaster/80">
        {[0, 1, 2].map((k) => (
          <p key={k} className={k === 2 ? "text-emerald-400" : ""}>
            <span className="text-alabaster/40">{String(9 + ((tick + k) % 3)).padStart(2, "0")}:{String((tick * 7 + k * 13) % 60).padStart(2, "0")}</span> {EVENTS[(tick + k) % EVENTS.length]}
          </p>
        ))}
      </div>
    </div>
  );
}

function Customer360Panel({ tick }: { tick: number }) {
  const items = [
    { icon: KanbanSquare, tint: "bg-terracotta text-white", title: "Global CRM consolidation", meta: "$480,000 · Negotiation", badge: `${78 + (tick % 3)}% win` },
    { icon: Headset, tint: "bg-emerald-500 text-white", title: "TCK-10479 · Forecast rollup", meta: "Email · High", badge: "AI Triaged" },
    { icon: ReceiptText, tint: "bg-amber-600 text-white", title: "INV-2026-0533", meta: "$182,500 · due in 12 days", badge: "Sent" },
  ];
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 rounded-xl bg-pine p-3.5 text-alabaster">
        <span className="flex size-10 items-center justify-center rounded-lg bg-white/10">
          <Building2 className="size-5" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="font-semibold">Corvane Systems</p>
          <p className="text-[11px] text-alabaster/65">Enterprise software · 9,000 employees</p>
        </div>
        <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-300">Healthy</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          ["Lifetime", "$1.9M"],
          ["Pipeline", "$668K"],
          ["Open AR", "$0"],
        ].map(([l, v]) => (
          <div key={l} className="rounded-lg border border-stone/80 bg-white p-2.5">
            <p className="text-[10px] text-ink-muted">{l}</p>
            <p className="font-mono text-sm font-semibold text-ink">{v}</p>
          </div>
        ))}
      </div>
      <ol className="space-y-2">
        {items.map((it) => (
          <li key={it.title} className="flex items-center gap-3 rounded-xl border border-stone/80 bg-white p-2.5">
            <span className={`flex size-7 shrink-0 items-center justify-center rounded-full ${it.tint}`}>
              <it.icon className="size-3.5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-semibold text-ink">{it.title}</span>
              <span className="block font-mono text-[10.5px] text-ink-muted">{it.meta}</span>
            </span>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-700">{it.badge}</span>
          </li>
        ))}
      </ol>
      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[12px] text-ink">
        <Sparkles className="mt-0.5 size-3.5 shrink-0 text-amber-600" aria-hidden />
        <span>
          <strong>Next best action:</strong> bundle the 400-seat expansion into the renewal — usage is at 92% of entitlement.
        </span>
      </div>
    </div>
  );
}

function BooksPanel({ tick }: { tick: number }) {
  const bars = [42, 48, 51, 57, 61, 66, 70, 74, 79, 83, 88, 92].map((v, i) => v + ((tick + i) % 3));
  const drafted = tick % 4 >= 2;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-5 gap-3">
        <div className="col-span-3 rounded-xl border border-stone/80 bg-white p-3.5">
          <p className="text-[11px] text-ink-muted">Monthly recurring revenue</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-ink tabular-nums">${(10.62 + tick * 0.01).toFixed(2)}M</p>
          <div className="mt-3 flex h-14 items-end gap-1" aria-hidden>
            {bars.map((h, i) => (
              <span key={i} className={`flex-1 rounded-t-sm transition-all duration-700 ${i === bars.length - 1 ? "bg-terracotta" : "bg-pine"}`} style={{ height: `${h}%`, opacity: 0.45 + i * 0.05 }} />
            ))}
          </div>
        </div>
        <div className="col-span-2 flex flex-col gap-3">
          <div className="flex-1 rounded-xl bg-pine p-3 text-alabaster">
            <p className="text-[10.5px] text-alabaster/65">Collected</p>
            <p className="font-mono text-lg font-semibold">$1.04M</p>
          </div>
          <div className="flex-1 rounded-xl border border-stone/80 bg-white p-3">
            <p className="text-[10.5px] text-ink-muted">Overdue</p>
            <p className="font-mono text-lg font-semibold text-red-600">$174K</p>
          </div>
        </div>
      </div>
      <div className="rounded-xl border border-stone/80 bg-white p-3.5">
        <p className="font-mono text-[10px] font-semibold tracking-[0.12em] text-ink-subtle uppercase">Cross-app flow</p>
        <div className="mt-2.5 flex items-center gap-2 text-[12px]">
          <span className="rounded-lg bg-emerald-50 px-2 py-1 font-semibold text-emerald-700">Deal → Closed Won</span>
          <ArrowRight className="size-3.5 shrink-0 text-ink-subtle" aria-hidden />
          <span className={`rounded-lg px-2 py-1 font-mono font-semibold transition-colors ${drafted ? "bg-amber-50 text-amber-700" : "bg-alabaster text-ink-subtle"}`}>
            {drafted ? "INV-2026-0541 drafted" : "drafting invoice…"}
          </span>
        </div>
        <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-alabaster">
          <div className="h-full w-[74%] bg-emerald-500" />
          <div className="h-full w-[11%] bg-red-400" />
          <div className="h-full w-[15%] bg-amber-400" />
        </div>
        <p className="mt-1.5 font-mono text-[10.5px] text-ink-muted">74% collected · 11% overdue · 15% not yet due</p>
      </div>
    </div>
  );
}
