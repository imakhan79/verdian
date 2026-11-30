"use client";

import { useEffect, useState } from "react";
import { Activity, Bot, CircleCheck, LoaderCircle, Sparkles, TrendingUp, Zap } from "lucide-react";

const BASE_SERIES = [42, 48, 45, 53, 51, 58, 62, 60, 67, 71, 69, 76, 82, 80, 88];

const STAGES = [
  { label: "Qualified", value: 18.4, pct: 100 },
  { label: "Solutioning", value: 12.9, pct: 70 },
  { label: "Proposal", value: 8.2, pct: 45 },
  { label: "Commit", value: 5.6, pct: 30 },
];

type AgentStatus = "running" | "done" | "queued";
const AGENT_SCRIPT: { name: string; task: string }[] = [
  { name: "Forecast Agent", task: "Reconciling Q3 commit across 14 regions" },
  { name: "Renewal Agent", task: "Drafting co-termed order for Halcyon" },
  { name: "Service Agent", task: "Resolved case #48213 — entitlement update" },
  { name: "Data Steward", task: "Federating 3 new warehouse tables" },
];

function sparkPath(series: number[], w: number, h: number) {
  const max = Math.max(...series);
  const min = Math.min(...series) - 6;
  const x = (i: number) => (i / (series.length - 1)) * w;
  const y = (v: number) => h - ((v - min) / (max - min)) * h;
  const line = series.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return { line, area: `${line} L${w},${h} L0,${h} Z`, last: { x: x(series.length - 1), y: y(series[series.length - 1]) } };
}

export function HeroTelemetry() {
  const [arr, setArr] = useState(128_420_000);
  const [series, setSeries] = useState(BASE_SERIES);
  const [tick, setTick] = useState(0);
  const [activeStage, setActiveStage] = useState<number | null>(null);

  useEffect(() => {
    const id = setInterval(() => {
      setArr((a) => a + Math.round(8_000 + Math.random() * 22_000));
      setSeries((s) => {
        const last = s[s.length - 1];
        const next = Math.max(60, Math.min(96, last + (Math.random() * 8 - 3)));
        return [...s.slice(1), next];
      });
      setTick((t) => t + 1);
    }, 2200);
    return () => clearInterval(id);
  }, []);

  const statuses: AgentStatus[] = AGENT_SCRIPT.map((_, i) => {
    const phase = (tick + i * 2) % 6;
    return phase < 3 ? "running" : phase < 5 ? "done" : "queued";
  });
  const running = statuses.filter((s) => s === "running").length;
  const { line, area, last } = sparkPath(series, 280, 72);

  return (
    <div className="relative mx-auto w-full max-w-[520px]">
      <div aria-hidden className="absolute -inset-6 rounded-[28px] bg-gradient-to-br from-pine/20 via-transparent to-terracotta/20 blur-2xl" />

      <div className="glass relative rounded-2xl p-3" role="img" aria-label="Illustration of Veridian's live revenue telemetry dashboard">
        <div className="flex items-center justify-between px-2 pt-1 pb-3">
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-stone" />
            <span className="size-2.5 rounded-full bg-stone" />
            <span className="size-2.5 rounded-full bg-stone" />
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-pine-50 px-2 py-0.5 text-[11px] font-semibold text-pine">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-pine opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-pine" />
            </span>
            Live telemetry
          </span>
        </div>

        <div className="grid grid-cols-5 gap-3">
          <div className="col-span-3 rounded-xl border border-stone/80 bg-white p-4">
            <div className="flex items-center justify-between text-[11px] font-medium text-ink-muted">
              <span>Annual recurring revenue</span>
              <TrendingUp className="size-3.5 text-pine" aria-hidden />
            </div>
            <p className="mt-1.5 font-display text-[1.65rem] leading-none font-bold tracking-[-0.03em] text-ink tabular-nums">
              ${(arr / 1_000_000).toFixed(2)}M
            </p>
            <p className="mt-1 text-[11px] font-semibold text-pine">+18.6% YoY</p>
            <svg viewBox="0 0 280 72" className="mt-3 h-16 w-full overflow-visible" aria-hidden>
              <defs>
                <linearGradient id="hero-spark" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#0B3B2D" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#0B3B2D" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={area} fill="url(#hero-spark)" className="transition-all duration-700" />
              <path d={line} fill="none" stroke="#0B3B2D" strokeWidth="2" strokeLinejoin="round" className="transition-all duration-700" />
              <circle cx={last.x} cy={last.y} r="4" fill="#E05A36" stroke="white" strokeWidth="2" className="transition-all duration-700" />
            </svg>
          </div>

          <div className="col-span-2 flex flex-col gap-3">
            <div className="flex-1 rounded-xl bg-pine p-3.5 text-alabaster">
              <div className="flex items-center gap-1.5 text-[11px] text-alabaster/70">
                <Bot className="size-3.5" aria-hidden /> Agents active
              </div>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums">{212 + running * 3}</p>
              <p className="text-[11px] text-alabaster/60">{(14_806 + tick * 7).toLocaleString("en-US")} actions today</p>
            </div>
            <div className="flex-1 rounded-xl border border-stone/80 bg-white p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                <Zap className="size-3.5 text-terracotta" aria-hidden /> Win rate
              </div>
              <p className="mt-1 font-display text-2xl font-bold text-ink">34.2%</p>
              <p className="text-[11px] font-semibold text-pine">+5.1 pts</p>
            </div>
          </div>

          <div className="col-span-5 rounded-xl border border-stone/80 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-ink">Pipeline by stage</p>
              <p className="text-[11px] text-ink-muted">
                {activeStage === null ? "$45.1M open" : `${STAGES[activeStage].label}: $${STAGES[activeStage].value}M`}
              </p>
            </div>
            <div className="mt-3 space-y-2">
              {STAGES.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  tabIndex={-1}
                  onMouseEnter={() => setActiveStage(i)}
                  onMouseLeave={() => setActiveStage(null)}
                  className="flex w-full items-center gap-3 text-left"
                >
                  <span className="w-20 text-[11px] text-ink-muted">{s.label}</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-alabaster">
                    <span
                      className={`block h-full rounded-full transition-all duration-300 ${activeStage === i ? "bg-terracotta" : "bg-pine"}`}
                      style={{ width: `${s.pct}%`, opacity: 1 - i * 0.14 }}
                    />
                  </span>
                  <span className="w-12 text-right text-[11px] font-semibold text-ink tabular-nums">${s.value}M</span>
                </button>
              ))}
            </div>
          </div>

          <div className="col-span-5 rounded-xl border border-stone/80 bg-white/90 p-2">
            <div className="flex items-center justify-between px-2 pt-1.5 pb-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <Activity className="size-3.5 text-pine" aria-hidden /> Autonomous workflows
              </p>
              <p className="text-[11px] text-ink-muted">{running} running</p>
            </div>
            <ul className="space-y-0.5">
              {AGENT_SCRIPT.map((a, i) => (
                <li key={a.name} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
                  <StatusDot status={statuses[i]} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-semibold text-ink">{a.name}</span>
                    <span className="block truncate text-[11px] text-ink-muted">{a.task}</span>
                  </span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold capitalize ${
                      statuses[i] === "running"
                        ? "bg-terracotta-50 text-terracotta-hover"
                        : statuses[i] === "done"
                          ? "bg-pine-50 text-pine"
                          : "bg-alabaster text-ink-muted"
                    }`}
                  >
                    {statuses[i]}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="glass absolute -bottom-6 -left-4 hidden items-center gap-2.5 rounded-xl px-3.5 py-2.5 sm:flex">
        <span className="flex size-8 items-center justify-center rounded-lg bg-terracotta text-white">
          <Sparkles className="size-4" aria-hidden />
        </span>
        <span>
          <span className="block text-[12px] font-semibold text-ink">Deal risk averted</span>
          <span className="block text-[11px] text-ink-muted">Corvane renewal · $1.2M</span>
        </span>
      </div>
    </div>
  );
}

function StatusDot({ status }: { status: AgentStatus }) {
  if (status === "running") return <LoaderCircle className="size-4 shrink-0 animate-spin text-terracotta" aria-hidden />;
  if (status === "done") return <CircleCheck className="size-4 shrink-0 text-pine" aria-hidden />;
  return <span className="mx-[3px] size-2.5 shrink-0 rounded-full border-2 border-stone" aria-hidden />;
}
