"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, Ear, Gauge, Headphones, MessageSquareQuote, Mic, PhoneIncoming, Radio, Smile, Timer, Users, Zap } from "lucide-react";
import { logSupervision } from "@/app/actions/contactCenter";
import { formatDuration } from "@/lib/workspace/format";
import type { Presence, RosterAgent } from "@/lib/workspace/types";
import { Button, Card, Dialog, Pill, type PillTone } from "@/components/workspace/ui";
import { useNow, useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { useSoftphone } from "./SoftphoneProvider";

export const PRESENCE_TONE: Record<Presence, PillTone> = {
  Available: "mint",
  "On Call": "terracotta",
  "After-Call Work": "amber",
  Break: "neutral",
  Offline: "dark",
};

const PRESENCE_DOT: Record<Presence, string> = {
  Available: "bg-emerald-500",
  "On Call": "bg-terracotta",
  "After-Call Work": "bg-amber-500",
  Break: "bg-stone",
  Offline: "bg-ink-subtle",
};

export function PresenceDot({ status }: { status: Presence }) {
  return <span className={`inline-block size-2 shrink-0 rounded-full ${PRESENCE_DOT[status]}`} aria-hidden />;
}

export function useCallKpis() {
  const { data } = useWorkspace();
  return useMemo(() => {
    const answered = data.calls.filter((c) => c.direction !== "Outbound");
    const slaFor = (q: string | null) => data.queues.find((x) => x.queue_name === q)?.sla_target_seconds ?? 30;
    const withinSla = answered.filter((c) => c.wait_seconds <= slaFor(c.queue_name)).length;
    const talked = data.calls.filter((c) => c.duration_seconds > 0);
    const aiResolved = data.calls.filter((c) => c.direction === "AI Handover" && c.disposition === "Resolved").length;
    const csat = data.roster.length ? data.roster.reduce((s, r) => s + r.csat_score, 0) / data.roster.length : 0;
    const waiting = data.queues.reduce((s, q) => s + q.waiting_calls, 0);
    return {
      serviceLevel: answered.length ? Math.round((withinSla / answered.length) * 100) : 100,
      asa: answered.length ? Math.round(answered.reduce((s, c) => s + c.wait_seconds, 0) / answered.length) : 0,
      aht: talked.length ? Math.round(talked.reduce((s, c) => s + c.duration_seconds, 0) / talked.length) : 0,
      deflection: answered.length ? Math.round((aiResolved / answered.length) * 100) : 0,
      csat,
      waiting,
    };
  }, [data.calls, data.queues, data.roster]);
}

const clock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

export function SupervisorWallboardView() {
  const { data } = useWorkspace();
  const kpi = useCallKpis();
  const now = useNow(1000);
  const sp = useSoftphone();
  const [monitor, setMonitor] = useState<{ agent: RosterAgent; mode: "listen" | "whisper" | "barge" } | null>(null);
  const [filter, setFilter] = useState<"all" | "human" | "ai">("all");

  const roster = data.roster.filter((r) => filter === "all" || (filter === "ai" ? r.role === "AI Voice Agent" : r.role !== "AI Voice Agent"));
  const counts = data.roster.reduce<Record<string, number>>((acc, r) => ({ ...acc, [r.presence_status]: (acc[r.presence_status] ?? 0) + 1 }), {});

  const tiles = [
    { label: "Service Level", value: `${kpi.serviceLevel}%`, sub: "answered within queue SLA", icon: Gauge, good: kpi.serviceLevel >= 80 },
    { label: "Avg Speed of Answer", value: clock(kpi.asa), sub: "ASA across inbound queues", icon: Timer, good: kpi.asa <= 30 },
    { label: "Avg Handle Time", value: clock(kpi.aht), sub: "AHT incl. after-call work", icon: Headphones, good: kpi.aht <= 360 },
    { label: "AI Deflection Rate", value: `${kpi.deflection}%`, sub: "resolved by AI voice agents", icon: Bot, good: kpi.deflection >= 15 },
    { label: "Live CSAT", value: kpi.csat.toFixed(2), sub: "out of 5 · rolling roster avg", icon: Smile, good: kpi.csat >= 4.5 },
  ];

  return (
    <div className="space-y-6">
      <section className="relative overflow-clip rounded-2xl bg-obsidian p-5 text-alabaster sm:p-6" aria-label="Live KPIs">
        <div aria-hidden className="bg-grid absolute inset-0 opacity-[0.1] invert" />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-emerald-400 uppercase">
            <Radio className="size-3.5 animate-pulse" aria-hidden /> Live command center
          </p>
          <Button size="sm" variant="primary" onClick={sp.simulateIncoming}>
            <PhoneIncoming className="size-3.5" aria-hidden /> Simulate incoming call
          </Button>
        </div>
        <div className="relative mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {tiles.map((t) => (
            <div key={t.label} className="rounded-xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
              <div className="flex items-center justify-between text-[11.5px] text-alabaster/65">
                {t.label}
                <t.icon className={`size-4 ${t.good ? "text-emerald-400" : "text-terracotta"}`} aria-hidden />
              </div>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums">{t.value}</p>
              <p className={`mt-1 text-[11px] ${t.good ? "text-emerald-300/80" : "text-terracotta-50/80"}`}>{t.sub}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        {data.queues.map((q) => (
          <Card key={q.id} className="p-5">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-ink">{q.queue_name}</p>
              <span className="font-mono text-[11px] text-ink-subtle">{q.ivr_keypress}</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {[
                ["Waiting", q.waiting_calls, q.waiting_calls > 1 ? "text-terracotta" : "text-ink"],
                ["Agents", q.active_agents, "text-ink"],
                ["SLA", `${q.sla_target_seconds}s`, "text-ink"],
              ].map(([l, v, cls]) => (
                <div key={String(l)} className="rounded-lg bg-alabaster py-2">
                  <p className={`font-mono text-lg font-semibold ${cls}`}>{v}</p>
                  <p className="text-[10.5px] text-ink-muted">{l}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 flex items-center justify-between text-[11.5px] text-ink-muted">
              <span>{q.routing_strategy}</span>
              <span className={q.callback_enabled ? "text-emerald-600" : ""}>{q.callback_enabled ? "Auto-callback on" : "No callback"}</span>
            </p>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-stone px-5 py-4">
          <h2 className="flex items-center gap-2 font-semibold text-ink">
            <Users className="size-4 text-pine" aria-hidden /> Live agent roster
          </h2>
          <div className="flex flex-wrap gap-2 text-[11px] text-ink-muted">
            {(["Available", "On Call", "After-Call Work", "Break", "Offline"] as Presence[]).map((p) => (
              <span key={p} className="flex items-center gap-1">
                <PresenceDot status={p} /> {p} <span className="font-mono">{counts[p] ?? 0}</span>
              </span>
            ))}
          </div>
          <div className="ml-auto flex rounded-brand border border-stone p-0.5" role="tablist" aria-label="Agent type">
            {(["all", "human", "ai"] as const).map((f) => (
              <button key={f} type="button" role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={`rounded-md px-2.5 py-1 text-xs font-semibold ${filter === f ? "bg-pine text-alabaster" : "text-ink-muted"}`}>
                {f === "all" ? "All" : f === "human" ? "Human" : "AI voice"}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="border-b border-stone bg-alabaster/70 text-left text-xs text-ink-muted">
                <th className="px-5 py-2.5 font-medium">Agent</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-3 py-2.5 font-medium">In status</th>
                <th className="px-3 py-2.5 font-medium">Current call</th>
                <th className="px-3 py-2.5 font-medium">Skills</th>
                <th className="px-3 py-2.5 text-right font-medium">Calls</th>
                <th className="px-3 py-2.5 text-right font-medium">CSAT</th>
                <th className="px-5 py-2.5 text-right font-medium">Monitor</th>
              </tr>
            </thead>
            <tbody>
              {roster.map((a) => {
                const since = now ? Math.max(0, Math.floor((now - new Date(a.status_since).getTime()) / 1000)) : 0;
                const onCall = a.presence_status === "On Call";
                return (
                  <tr key={a.id} className="border-b border-stone/60 last:border-0">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className={`flex size-8 items-center justify-center rounded-full text-[11px] font-bold ${a.role === "AI Voice Agent" ? "bg-amber-600 text-white" : "bg-pine text-alabaster"}`}>
                          {a.role === "AI Voice Agent" ? <Bot className="size-4" aria-hidden /> : a.agent_name.split(" ").map((p) => p[0]).join("").slice(0, 2)}
                        </span>
                        <span>
                          <span className="block font-semibold text-ink">{a.agent_name}{a.is_self ? " (you)" : ""}</span>
                          <span className="block text-[11px] text-ink-muted">{a.role}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Pill tone={PRESENCE_TONE[a.presence_status]}>
                        <PresenceDot status={a.presence_status} /> {a.presence_status}
                      </Pill>
                    </td>
                    <td className={`px-3 py-3 font-mono text-xs tabular-nums ${onCall && since > 600 ? "text-red-600" : "text-ink-muted"}`}>{now ? formatDuration(since * 1000) : "—"}</td>
                    <td className="max-w-[220px] truncate px-3 py-3 text-xs text-ink">{a.current_call_topic ?? <span className="text-ink-subtle">—</span>}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        {a.skills.slice(0, 3).map((s) => (
                          <span key={s} className="rounded-md bg-alabaster px-1.5 py-0.5 text-[10.5px] text-ink-muted">{s}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right font-mono">{a.calls_handled_today}</td>
                    <td className="px-3 py-3 text-right font-mono">{a.csat_score.toFixed(2)}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        {(
                          [
                            ["listen", Ear, "Listen"],
                            ["whisper", MessageSquareQuote, "Whisper"],
                            ["barge", Mic, "Barge-In"],
                          ] as const
                        ).map(([mode, Icon, label]) => (
                          <button
                            key={mode}
                            type="button"
                            disabled={!onCall || a.is_self}
                            onClick={() => setMonitor({ agent: a, mode })}
                            title={onCall ? `${label}: ${a.agent_name}` : "Only available while the agent is on a call"}
                            className="inline-flex h-7 items-center gap-1 rounded-md border border-stone px-2 text-[11px] font-semibold text-ink hover:border-pine hover:text-pine disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <Icon className="size-3" aria-hidden /> {label}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {monitor && <MonitorModal agent={monitor.agent} initialMode={monitor.mode} onClose={() => setMonitor(null)} />}
    </div>
  );
}

function liveLines(topic: string) {
  const [subject, account = "the customer"] = topic.split(" · ");
  return [
    { speaker: "Caller", text: `Hi, I'm calling from ${account} about ${subject.toLowerCase()}.` },
    { speaker: "Agent", text: "Thanks for holding — I have your account open. Let me take a look." },
    { speaker: "Caller", text: "We've been dealing with this since this morning and it's affecting our team." },
    { speaker: "Agent", text: "I understand. I can see the issue and I'm applying the fix now." },
    { speaker: "Caller", text: "Okay, how long should that take?" },
    { speaker: "Agent", text: "About five minutes. I'll stay on the line until it's confirmed." },
    { speaker: "Caller", text: "Alright — it's working now. Thank you." },
  ] as const;
}

function MonitorModal({ agent, initialMode, onClose }: { agent: RosterAgent; initialMode: "listen" | "whisper" | "barge"; onClose: () => void }) {
  const { run } = useWorkspace();
  const [mode, setMode] = useState(initialMode);
  const [lines, setLines] = useState<{ speaker: string; text: string }[]>([]);
  const [whisper, setWhisper] = useState("");
  const [bars, setBars] = useState<number[]>(() => Array.from({ length: 48 }, () => 0.2));
  const script = useRef(liveLines(agent.current_call_topic ?? "Account question · Customer"));
  const idx = useRef(0);
  const logged = useRef(new Set<string>());

  useEffect(() => {
    if (logged.current.has(mode)) return;
    logged.current.add(mode);
    void run({ action: () => logSupervision(agent.id, mode) });
  }, [mode, agent.id, run]);

  useEffect(() => {
    const talk = setInterval(() => {
      const s = script.current;
      if (idx.current < s.length) {
        const next = s[idx.current++];
        setLines((l) => [...l, next]);
      }
    }, 2600);
    const wave = setInterval(() => setBars((b) => b.map((_, i) => 0.15 + Math.abs(Math.sin(Date.now() / 180 + i * 0.6)) * (0.35 + Math.random() * 0.5))), 120);
    return () => {
      clearInterval(talk);
      clearInterval(wave);
    };
  }, []);

  const sendWhisper = () => {
    if (!whisper.trim()) return;
    setLines((l) => [...l, { speaker: "Supervisor (whisper — agent only)", text: whisper.trim() }]);
    void run({ action: () => logSupervision(agent.id, "whisper", whisper.trim()) });
    setWhisper("");
  };

  return (
    <Dialog title={`Monitoring ${agent.agent_name}`} description={agent.current_call_topic ?? "Live call"} onClose={onClose} wide>
      <div className="flex rounded-brand border border-stone p-1" role="tablist" aria-label="Monitoring mode">
        {(
          [
            ["listen", Ear, "Listen", "Silent — neither party hears you"],
            ["whisper", MessageSquareQuote, "Whisper", "Coach the agent privately"],
            ["barge", Mic, "Barge-In", "Join the call — both parties hear you"],
          ] as const
        ).map(([m, Icon, label, hint]) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} title={hint} onClick={() => setMode(m)} className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold ${mode === m ? "bg-pine text-alabaster" : "text-ink-muted"}`}>
            <Icon className="size-4" aria-hidden /> {label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl bg-obsidian p-4">
        <div className="flex items-center justify-between font-mono text-[11px] text-alabaster/60">
          <span className="flex items-center gap-1.5 text-red-400">
            <span className="size-1.5 animate-pulse rounded-full bg-red-500" /> LIVE AUDIO
          </span>
          <span>{mode === "listen" ? "muted · listen only" : mode === "whisper" ? "whisper channel open" : "barged in · 3-way"}</span>
        </div>
        <div className="mt-3 flex h-16 items-center gap-[3px]" aria-hidden>
          {bars.map((h, i) => (
            <span key={i} className={`flex-1 rounded-full transition-[height] duration-100 ${mode === "barge" ? "bg-terracotta" : "bg-emerald-400"}`} style={{ height: `${h * 100}%` }} />
          ))}
        </div>
      </div>

      <div className="mt-4 max-h-56 space-y-2 overflow-y-auto rounded-xl border border-stone p-3" aria-live="polite">
        {lines.length === 0 && <p className="text-sm text-ink-subtle">Connecting to the live call…</p>}
        {lines.map((l, i) => (
          <p key={i} className="text-[13px]">
            <span className={`font-semibold ${l.speaker.startsWith("Supervisor") ? "text-violet-700" : l.speaker === "Caller" ? "text-terracotta-hover" : "text-pine"}`}>{l.speaker}: </span>
            <span className="text-ink">{l.text}</span>
          </p>
        ))}
      </div>

      {mode === "whisper" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendWhisper();
          }}
          className="mt-3 flex gap-2"
        >
          <input value={whisper} onChange={(e) => setWhisper(e.target.value)} placeholder="Coach the agent (only they hear this)…" className="h-10 flex-1 rounded-brand border border-stone px-3 text-sm outline-none focus:border-pine" aria-label="Whisper message" />
          <Button type="submit" variant="pine">
            <Zap className="size-4" aria-hidden /> Whisper
          </Button>
        </form>
      )}
      {mode === "barge" && (
        <p className="mt-3 rounded-lg bg-terracotta-50 p-3 text-[12.5px] text-terracotta-hover">You&apos;re live on the call. The customer and {agent.agent_name} can both hear you.</p>
      )}
    </Dialog>
  );
}
