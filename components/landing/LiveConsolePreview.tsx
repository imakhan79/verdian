"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, Bot, Building2, CreditCard, Headset, MonitorDot, PhoneCall, ReceiptText, ShieldAlert, Sparkles, Timer, Users } from "lucide-react";

const TABS = [
  { id: "voice", label: "Live Voice AI & Transcript", icon: AudioLines },
  { id: "pop", label: "Customer 360 Screen-Pop", icon: Building2 },
  { id: "wall", label: "Supervisor Wallboard", icon: MonitorDot },
] as const;
type TabId = (typeof TABS)[number]["id"];

const TRANSCRIPT = [
  { who: "AI", text: "Thanks for calling Veridian billing — I see an overdue balance. Is that why you're calling?", mood: 0 },
  { who: "Caller", text: "Yes, we never received invoice 0502 and now there's a late fee.", mood: -1 },
  { who: "Caller", text: "This is the second time this year. I need this sorted today.", mood: -2 },
  { who: "Agent", text: "I'm sorry, Owen — I'm waiving the late fee and texting a secure payment link now.", mood: 1 },
  { who: "Caller", text: "Great, got it. Thanks for the quick help.", mood: 2 },
];

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export function LiveConsolePreview() {
  const [tab, setTab] = useState<TabId>("voice");
  const [tick, setTick] = useState(0);
  const pinned = useRef(false);

  useEffect(() => {
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      setTick(n);
      if (!pinned.current && n % 7 === 0) setTab((cur) => TABS[(TABS.findIndex((x) => x.id === cur) + 1) % TABS.length].id);
    }, 1500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <div aria-hidden className="absolute -inset-6 rounded-[28px] bg-gradient-to-br from-pine/20 via-transparent to-terracotta/20 blur-2xl" />
      <div className="glass relative rounded-2xl p-3">
        <div className="flex items-center justify-between px-2 pt-1 pb-3">
          <span className="flex items-center gap-2 text-[12px] font-semibold text-ink">
            <PhoneCall className="size-3.5 text-emerald-600" aria-hidden /> Agent Console
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-emerald-700">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative size-1.5 rounded-full bg-emerald-500" />
            </span>
            On call · {clock(42 + tick)}
          </span>
        </div>

        <div role="tablist" aria-label="Console preview" className="grid grid-cols-3 gap-1 rounded-xl bg-alabaster p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`lc-tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`lc-panel-${t.id}`}
              onClick={() => {
                pinned.current = true;
                setTab(t.id);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-1.5 py-2 text-[11px] leading-tight font-semibold transition-all sm:text-xs ${tab === t.id ? "bg-white text-pine shadow-sm" : "text-ink-muted hover:text-ink"}`}
            >
              <t.icon className="hidden size-3.5 shrink-0 sm:block" aria-hidden />
              {t.label}
            </button>
          ))}
        </div>

        <div id={`lc-panel-${tab}`} role="tabpanel" aria-labelledby={`lc-tab-${tab}`} key={tab} className="mt-3 min-h-[380px] animate-fade-up">
          {tab === "voice" && <VoicePanel tick={tick} />}
          {tab === "pop" && <ScreenPopPanel />}
          {tab === "wall" && <WallboardPanel tick={tick} />}
        </div>
      </div>
    </div>
  );
}

function VoicePanel({ tick }: { tick: number }) {
  const shown = TRANSCRIPT.slice(0, Math.min(TRANSCRIPT.length, 2 + (tick % 6)));
  const mood = shown.reduce((s, l) => s + l.mood, 0);
  const pct = Math.max(5, Math.min(95, 50 + mood * 14));
  const label = pct > 62 ? "Positive" : pct < 38 ? "Frustrated" : "Neutral";
  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-obsidian p-3">
        <div className="flex h-10 items-center gap-[3px]" aria-hidden>
          {Array.from({ length: 44 }, (_, i) => (
            <span key={i} className="flex-1 rounded-full bg-emerald-400 transition-[height] duration-500" style={{ height: `${20 + Math.abs(Math.sin((tick + i) * 0.7)) * 80}%` }} />
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-stone/80 bg-white p-3">
        <div className="flex justify-between text-[11px]">
          <span className="font-semibold text-ink">Caller sentiment</span>
          <span className={`font-mono font-semibold ${label === "Positive" ? "text-emerald-600" : label === "Frustrated" ? "text-red-600" : "text-amber-600"}`}>{label}</span>
        </div>
        <div className="relative mt-1.5 h-2 rounded-full bg-gradient-to-r from-red-400 via-amber-300 to-emerald-400">
          <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-obsidian shadow transition-all duration-700" style={{ left: `${pct}%` }} />
        </div>
      </div>
      <ul className="space-y-1.5 rounded-xl border border-stone/80 bg-white p-3">
        {shown.map((l, i) => (
          <li key={i} className="text-[12px]">
            <span className={`font-semibold ${l.who === "Caller" ? "text-terracotta-hover" : l.who === "Agent" ? "text-pine" : "text-amber-700"}`}>{l.who}: </span>
            <span className="text-ink">{l.text}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[12px]">
        <Sparkles className="mt-0.5 size-3.5 shrink-0 text-amber-600" aria-hidden />
        <span className="flex-1 text-ink">
          <strong>Next best action:</strong> late fees can be waived once per 12 months — send a secure payment link.
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-pine px-2 py-1 text-[11px] font-semibold text-alabaster">
          <CreditCard className="size-3" aria-hidden /> Send link
        </span>
      </div>
    </div>
  );
}

function ScreenPopPanel() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 rounded-xl bg-pine p-3.5 text-alabaster">
        <span className="flex size-10 items-center justify-center rounded-lg bg-white/10">
          <Building2 className="size-5" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="font-semibold">Owen Hart · Quarry Labs</p>
          <p className="font-mono text-[11px] text-alabaster/65">+1 (206) 555-0135 · Billing queue · Press 3</p>
        </div>
        <span className="rounded-full bg-red-400/20 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-red-200">At risk</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          ["Lifetime", "$339K"],
          ["Open deals", "1"],
          ["Overdue", "$42,000"],
        ].map(([l, v]) => (
          <div key={l} className="rounded-lg border border-stone/80 bg-white p-2.5">
            <p className="text-[10px] text-ink-muted">{l}</p>
            <p className="font-mono text-sm font-semibold text-ink">{v}</p>
          </div>
        ))}
      </div>
      <ol className="space-y-2">
        {[
          { icon: ReceiptText, tint: "bg-amber-600", title: "INV-2026-0502", meta: "$42,000 · 11 days overdue", tag: "Overdue" },
          { icon: Headset, tint: "bg-emerald-500", title: "TCK-10484 · WhatsApp", meta: "Please resend invoice with PO", tag: "Open" },
          { icon: PhoneCall, tint: "bg-terracotta", title: "Last call · 1 day ago", meta: "Late fee dispute · Resolved", tag: "Frustrated" },
        ].map((r) => (
          <li key={r.title} className="flex items-center gap-3 rounded-xl border border-stone/80 bg-white p-2.5">
            <span className={`flex size-7 items-center justify-center rounded-full text-white ${r.tint}`}>
              <r.icon className="size-3.5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-semibold text-ink">{r.title}</span>
              <span className="block font-mono text-[10.5px] text-ink-muted">{r.meta}</span>
            </span>
            <span className="rounded-full border border-stone px-2 py-0.5 text-[10px] font-semibold text-ink-muted">{r.tag}</span>
          </li>
        ))}
      </ol>
      <div className="grid grid-cols-2 gap-2">
        <span className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-pine py-2 text-[12px] font-semibold text-alabaster">
          <CreditCard className="size-3.5" aria-hidden /> Send payment link
        </span>
        <span className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone bg-white py-2 text-[12px] font-semibold text-ink">
          <ShieldAlert className="size-3.5" aria-hidden /> Escalate
        </span>
      </div>
    </div>
  );
}

function WallboardPanel({ tick }: { tick: number }) {
  const agents = [
    { name: "Maya Chen", status: "On Call", color: "bg-terracotta", t: 312 + tick },
    { name: "Aria (AI)", status: "On Call", color: "bg-terracotta", t: 48 + (tick % 40) },
    { name: "Hannah Okafor", status: "After-Call Work", color: "bg-amber-500", t: 64 + tick },
    { name: "Lena Fischer", status: "Available", color: "bg-emerald-500", t: 121 + tick },
  ];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 rounded-xl bg-obsidian p-3 text-alabaster">
        {[
          { icon: Timer, l: "Service level", v: `${92 + (tick % 4)}%` },
          { icon: Users, l: "Waiting", v: `${3 - (tick % 3)}` },
          { icon: Bot, l: "AI deflection", v: "68%" },
        ].map((k) => (
          <div key={k.l} className="rounded-lg bg-white/[0.06] p-2.5">
            <k.icon className="size-3.5 text-emerald-400" aria-hidden />
            <p className="mt-1 font-mono text-lg font-semibold">{k.v}</p>
            <p className="text-[10px] text-alabaster/55">{k.l}</p>
          </div>
        ))}
      </div>
      <ul className="divide-y divide-stone/70 rounded-xl border border-stone/80 bg-white">
        {agents.map((a) => (
          <li key={a.name} className="flex items-center gap-3 px-3 py-2.5 text-[12.5px]">
            <span className={`size-2 rounded-full ${a.color}`} aria-hidden />
            <span className="flex-1 font-semibold text-ink">{a.name}</span>
            <span className="text-ink-muted">{a.status}</span>
            <span className="w-12 text-right font-mono text-[11px] text-ink-subtle">{clock(a.t)}</span>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        {["Listen", "Whisper", "Barge-In"].map((b) => (
          <span key={b} className="flex-1 rounded-lg border border-stone bg-white py-2 text-center text-[12px] font-semibold text-ink">
            {b}
          </span>
        ))}
      </div>
    </div>
  );
}
