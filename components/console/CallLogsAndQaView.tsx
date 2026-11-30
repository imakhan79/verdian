"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AudioLines, Bot, Pause, Phone, PhoneIncoming, PhoneOutgoing, Play, Search, Sparkles } from "lucide-react";
import { qaScorecard } from "@/lib/console/intel";
import { formatDuration, relativeTime } from "@/lib/workspace/format";
import { DISPOSITIONS, SENTIMENTS, type VoiceCall } from "@/lib/workspace/types";
import { Card, EmptyState, Pill, type PillTone, inputCls } from "@/components/workspace/ui";
import { useNow, useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { useSoftphone } from "./SoftphoneProvider";

export const SENTIMENT_TONE: Record<string, PillTone> = { Positive: "mint", Neutral: "neutral", Frustrated: "red" };
const DISPO_TONE: Record<string, PillTone> = { Resolved: "mint", Escalated: "red", "Callback Scheduled": "amber", "Voicemail Left": "neutral", "Sale Closed": "pine" };
const DIR_ICON = { Inbound: PhoneIncoming, Outbound: PhoneOutgoing, "AI Handover": Bot } as const;

function highlight(text: string, q: string) {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded bg-amber-200 px-0.5">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

export function CallLogsAndQaView() {
  const { data } = useWorkspace();
  const now = useNow(30_000);
  const [q, setQ] = useState("");
  const [sentiment, setSentiment] = useState("all");
  const [dispo, setDispo] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const calls = data.calls.filter((c) => {
    const s = q.trim().toLowerCase();
    const text = `${c.caller_name} ${c.account_name ?? ""} ${c.caller_phone} ${c.ai_summary ?? ""} ${c.transcript_json.map((l) => l.text).join(" ")}`.toLowerCase();
    return (!s || text.includes(s)) && (sentiment === "all" || c.sentiment === sentiment) && (dispo === "all" || c.disposition === dispo);
  });
  const selected = data.calls.find((c) => c.id === selectedId) ?? calls[0] ?? null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search callers, accounts, numbers and full transcripts…" className={`${inputCls} pl-9`} aria-label="Search calls" />
        </div>
        <select value={sentiment} onChange={(e) => setSentiment(e.target.value)} className={`${inputCls} lg:w-44`} aria-label="Sentiment">
          <option value="all">All sentiment</option>
          {SENTIMENTS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select value={dispo} onChange={(e) => setDispo(e.target.value)} className={`${inputCls} lg:w-52`} aria-label="Disposition">
          <option value="all">All dispositions</option>
          {DISPOSITIONS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Card className="overflow-hidden">
          {calls.length === 0 ? (
            <EmptyState icon={AudioLines} title="No calls match" body="Try a different search or filter." />
          ) : (
            <ul className="max-h-[calc(100dvh-240px)] divide-y divide-stone/70 overflow-y-auto">
              {calls.map((c) => {
                const Icon = DIR_ICON[c.direction];
                const active = selected?.id === c.id;
                return (
                  <li key={c.id}>
                    <button type="button" onClick={() => setSelectedId(c.id)} className={`flex w-full gap-3 px-4 py-3 text-left ${active ? "bg-pine-50" : "hover:bg-alabaster/60"}`} aria-current={active}>
                      <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${c.direction === "AI Handover" ? "bg-amber-50 text-amber-700" : "bg-alabaster text-ink-muted"}`} title={c.direction}>
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-ink">{c.caller_name}</span>
                          <span className="ml-auto font-mono text-[11px] text-ink-subtle">{formatDuration(c.duration_seconds * 1000)}</span>
                        </span>
                        <span className="block truncate text-xs text-ink-muted">
                          {c.account_name ?? "New lead"} · <span className="font-mono">{c.caller_phone}</span> · {now ? relativeTime(c.created_at, now) : ""}
                        </span>
                        <span className="mt-1.5 flex gap-1.5">
                          <Pill tone={SENTIMENT_TONE[c.sentiment]}>{c.sentiment}</Pill>
                          <Pill tone={DISPO_TONE[c.disposition]}>{c.disposition}</Pill>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
        {selected && <CallDetail key={selected.id} call={selected} query={q} />}
      </div>
    </div>
  );
}

function CallDetail({ call, query }: { call: VoiceCall; query: string }) {
  const sp = useSoftphone();
  const [playing, setPlaying] = useState(false);
  const [pos, setPosState] = useState(0);
  const posRef = useRef(0);
  const setPos = (v: number | ((p: number) => number)) => {
    const next = typeof v === "function" ? v(posRef.current) : v;
    posRef.current = next;
    setPosState(next);
  };
  const total = Math.max(1, call.duration_seconds);
  const qa = useMemo(() => qaScorecard(call.transcript_json, call.duration_seconds), [call]);
  const peaks = useMemo(() => Array.from({ length: 72 }, (_, i) => 0.25 + Math.abs(Math.sin(i * 1.7 + call.call_sid.charCodeAt(4))) * 0.75), [call.call_sid]);

  // Playback runs at 8x so a full call can be reviewed quickly.
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      const next = Math.min(total, posRef.current + 0.8);
      posRef.current = next;
      setPosState(next);
      if (next >= total) setPlaying(false);
    }, 100);
    return () => clearInterval(id);
  }, [playing, total]);

  const activeLine = [...call.transcript_json].reverse().find((l) => l.t <= pos);

  return (
    <Card className="flex flex-col">
      <div className="border-b border-stone p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] text-ink-subtle">{call.call_sid}</span>
          <Pill tone={SENTIMENT_TONE[call.sentiment]}>{call.sentiment}</Pill>
          <Pill tone={DISPO_TONE[call.disposition]}>{call.disposition}</Pill>
        </div>
        <div className="mt-2 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-ink">{call.caller_name}</h2>
            <p className="text-sm text-ink-muted">
              {call.account_name ?? "New lead"} · {call.direction} · {call.queue_name ?? "—"} · waited <span className="font-mono">{call.wait_seconds}s</span>
            </p>
          </div>
          <button type="button" disabled={sp.phase !== "idle"} onClick={() => sp.dial(call.caller_phone, { name: call.caller_name, accountName: call.account_name, topic: "following up on your recent call" })} className="inline-flex h-9 items-center gap-1.5 rounded-brand bg-emerald-600 px-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
            <Phone className="size-4" aria-hidden /> Call back
          </button>
        </div>

        <div className="mt-4 rounded-xl bg-obsidian p-3">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => (pos >= total ? (setPos(0), setPlaying(true)) : setPlaying((p) => !p))} className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white" aria-label={playing ? "Pause recording" : "Play recording"}>
              {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
            </button>
            <div
              className="relative flex h-10 flex-1 cursor-pointer items-center gap-[2px]"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setPos(((e.clientX - r.left) / r.width) * total);
              }}
              role="slider"
              aria-label="Recording position"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={Math.round(pos)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") setPos((p) => Math.min(total, p + 5));
                if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
              }}
            >
              {peaks.map((h, i) => (
                <span key={i} className={`flex-1 rounded-full ${i / peaks.length <= pos / total ? "bg-emerald-400" : "bg-white/25"}`} style={{ height: `${h * 100}%` }} />
              ))}
            </div>
            <span className="w-20 text-right font-mono text-[11px] text-alabaster/70 tabular-nums">
              {formatDuration(pos * 1000)} / {formatDuration(total * 1000)}
            </span>
          </div>
        </div>
      </div>

      <div className="grid flex-1 gap-0 lg:grid-cols-[1.4fr_1fr]">
        <div className="border-b border-stone p-5 lg:border-r lg:border-b-0">
          <p className="font-mono text-[10px] font-semibold tracking-[0.12em] text-ink-subtle uppercase">Transcript</p>
          <ol className="mt-3 max-h-80 space-y-2.5 overflow-y-auto">
            {call.transcript_json.map((l, i) => (
              <li key={i} className={`rounded-lg p-2 text-[13px] transition-colors ${activeLine === l && (playing || pos > 0) ? "bg-emerald-50" : ""}`}>
                <button type="button" onClick={() => setPos(l.t)} className="mr-2 font-mono text-[10.5px] text-ink-subtle hover:text-pine" aria-label={`Jump to ${l.t}s`}>
                  {formatDuration(l.t * 1000)}
                </button>
                <span className={`font-semibold ${l.speaker === "Caller" ? "text-terracotta-hover" : l.speaker === "Agent" ? "text-pine" : "text-amber-700"}`}>{l.speaker}: </span>
                <span className="text-ink">{highlight(l.text, query.trim())}</span>
              </li>
            ))}
          </ol>
          {call.ai_summary && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/60 p-3">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-amber-800">
                <Sparkles className="size-3.5" aria-hidden /> AI summary
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink">{call.ai_summary}</p>
            </div>
          )}
        </div>
        <div className="p-5">
          <p className="font-mono text-[10px] font-semibold tracking-[0.12em] text-ink-subtle uppercase">AI quality scorecard</p>
          <p className={`mt-2 font-mono text-4xl font-semibold ${qa.total >= 85 ? "text-emerald-600" : qa.total >= 70 ? "text-amber-600" : "text-red-600"}`}>
            {qa.total}
            <span className="text-base text-ink-subtle">/100</span>
          </p>
          <ul className="mt-4 space-y-3">
            {qa.criteria.map((c) => (
              <li key={c.label}>
                <div className="flex justify-between text-[12.5px]">
                  <span className="font-medium text-ink">{c.label}</span>
                  <span className="font-mono text-ink-muted">{c.score}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-alabaster">
                  <div className={`h-full rounded-full ${c.score >= 85 ? "bg-emerald-500" : c.score >= 65 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${c.score}%` }} />
                </div>
                <p className="mt-0.5 text-[11px] text-ink-subtle">{c.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
