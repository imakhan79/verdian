"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRightLeft,
  BookOpen,
  Building2,
  ChevronDown,
  CircleDot,
  CreditCard,
  Delete,
  Grid3x3,
  Headset,
  KanbanSquare,
  Mic,
  MicOff,
  Pause,
  Phone,
  PhoneCall,
  PhoneIncoming,
  PhoneOff,
  Play,
  ReceiptText,
  Send,
  ShieldAlert,
  Sparkles,
  Voicemail,
  X,
} from "lucide-react";
import { createEscalationTicket, sendPaymentLink } from "@/app/actions/contactCenter";
import { playDtmf } from "@/lib/console/audio";
import { matchKnowledge, samePhone, sentimentLabel, sentimentScore, summarizeCall } from "@/lib/console/intel";
import { formatDuration, money } from "@/lib/workspace/format";
import { DISPOSITIONS, OPEN_STAGES, type Disposition } from "@/lib/workspace/types";
import { useShell } from "@/components/workspace/shell-context";
import { Button, Pill } from "@/components/workspace/ui";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { useSoftphone, type ActiveCall } from "./SoftphoneProvider";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
const SUB: Record<string, string> = { "2": "ABC", "3": "DEF", "4": "GHI", "5": "JKL", "6": "MNO", "7": "PQRS", "8": "TUV", "9": "WXYZ", "0": "+" };

function Keypad({ onKey }: { onKey: (k: string) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Dial pad">
      {KEYS.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => {
            playDtmf(k);
            onKey(k);
          }}
          className="flex h-12 flex-col items-center justify-center rounded-xl border border-stone bg-white transition-colors hover:border-pine hover:bg-pine-50 active:scale-95"
        >
          <span className="font-mono text-lg leading-none font-semibold text-ink">{k}</span>
          {SUB[k] && <span className="mt-0.5 font-mono text-[8px] tracking-[0.15em] text-ink-subtle">{SUB[k]}</span>}
        </button>
      ))}
    </div>
  );
}

function SentimentMeter({ score }: { score: number }) {
  const label = sentimentLabel(score);
  const pct = ((score + 1) / 2) * 100;
  return (
    <div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-semibold text-ink">Caller sentiment</span>
        <span className={`font-mono font-semibold ${label === "Positive" ? "text-emerald-600" : label === "Frustrated" ? "text-red-600" : "text-amber-600"}`}>{label}</span>
      </div>
      <div className="relative mt-1.5 h-2 rounded-full bg-gradient-to-r from-red-400 via-amber-300 to-emerald-400" role="meter" aria-valuemin={-1} aria-valuemax={1} aria-valuenow={Number(score.toFixed(2))} aria-label="Caller sentiment">
        <span className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-obsidian shadow transition-all duration-700" style={{ left: `${pct}%` }} />
      </div>
      <div className="mt-1 flex justify-between font-mono text-[9px] text-ink-subtle">
        <span>Frustrated</span>
        <span>Neutral</span>
        <span>Positive</span>
      </div>
    </div>
  );
}

function ScreenPop({ call }: { call: ActiveCall }) {
  const { data } = useWorkspace();
  const { openAccount } = useShell();
  const account = call.accountName ?? data.deals.find((d) => samePhone(d.contact_phone, call.callerPhone))?.account_name ?? null;
  if (!account) {
    return (
      <div className="rounded-xl border border-dashed border-stone p-3 text-xs text-ink-muted">
        No matching account for <span className="font-mono">{call.callerPhone}</span> — this looks like a new lead.
      </div>
    );
  }
  const deals = data.deals.filter((d) => d.account_name === account && (OPEN_STAGES as readonly string[]).includes(d.stage));
  const tickets = data.tickets.filter((t) => t.account_name === account && t.status !== "Resolved");
  const invoices = data.invoices.filter((i) => i.account_name === account && (i.status === "Sent" || i.status === "Overdue"));
  return (
    <div className="rounded-xl border border-stone bg-white">
      <button type="button" onClick={() => openAccount(account)} className="flex w-full items-center gap-2 border-b border-stone px-3 py-2 text-left hover:bg-alabaster/60">
        <Building2 className="size-4 text-pine" aria-hidden />
        <span className="flex-1 text-sm font-semibold text-ink">{account}</span>
        <span className="text-[11px] font-semibold text-pine">Customer 360 →</span>
      </button>
      <div className="grid grid-cols-3 divide-x divide-stone text-center">
        {[
          { icon: KanbanSquare, label: "Open deals", value: deals.length, sub: money(deals.reduce((s, d) => s + d.amount, 0)) },
          { icon: Headset, label: "Open tickets", value: tickets.length, sub: tickets[0]?.priority ?? "—" },
          { icon: ReceiptText, label: "Unpaid", value: invoices.length, sub: money(invoices.reduce((s, i) => s + i.amount, 0)) },
        ].map((c) => (
          <div key={c.label} className="px-2 py-2">
            <c.icon className="mx-auto size-3.5 text-ink-subtle" aria-hidden />
            <p className="mt-0.5 font-mono text-sm font-semibold text-ink">{c.value}</p>
            <p className="text-[10px] text-ink-muted">{c.label}</p>
            <p className="font-mono text-[10px] text-ink-subtle">{c.sub}</p>
          </div>
        ))}
      </div>
      {(deals[0] || tickets[0] || invoices[0]) && (
        <ul className="space-y-1 border-t border-stone px-3 py-2 text-[11.5px]">
          {deals[0] && <li className="truncate text-ink"><span className="font-semibold">Deal:</span> {deals[0].title} · {deals[0].stage} · <span className="font-mono">{deals[0].ai_win_probability}%</span></li>}
          {tickets[0] && <li className="truncate text-ink"><span className="font-semibold">Ticket:</span> <span className="font-mono">{tickets[0].ticket_number}</span> {tickets[0].subject}</li>}
          {invoices[0] && <li className="truncate text-ink"><span className="font-semibold">Invoice:</span> <span className="font-mono">{invoices[0].invoice_number}</span> {invoices[0].status} · {money(invoices[0].amount)}</li>}
        </ul>
      )}
    </div>
  );
}

export function PersistentSoftphoneDock() {
  const sp = useSoftphone();
  const { phase, call, dockOpen, setDockOpen, elapsed } = sp;
  const [number, setNumber] = useState("");
  const { data } = useWorkspace();

  const contacts = useMemo(() => {
    const seen = new Set<string>();
    return data.deals
      .filter((d) => d.contact_phone && !seen.has(d.account_name) && seen.add(d.account_name))
      .slice(0, 6);
  }, [data.deals]);

  const live = phase === "active" || phase === "acw";
  const label =
    phase === "ringing" ? "Incoming call" : phase === "dialing" ? "Calling…" : phase === "active" ? `On call · ${formatDuration(elapsed * 1000)}` : phase === "acw" ? "Wrap-up" : "Softphone";

  return (
    <>
      {!dockOpen && (
        <button
          type="button"
          onClick={() => setDockOpen(true)}
          className={`fixed right-4 bottom-4 z-[75] flex h-12 items-center gap-2 rounded-full px-5 font-semibold text-white shadow-[0_12px_30px_-10px_rgba(11,59,45,0.7)] transition-colors ${
            phase === "ringing" ? "animate-pulse bg-emerald-600" : phase === "idle" ? "bg-pine hover:bg-pine-800" : "bg-terracotta"
          }`}
          aria-label="Open softphone"
        >
          {phase === "ringing" ? <PhoneIncoming className="size-4" /> : <Phone className="size-4" />}
          <span className="font-mono text-sm">{label}</span>
        </button>
      )}

      {dockOpen && !live && (
        <section aria-label="Softphone" className="fixed right-4 bottom-4 z-[75] w-[min(340px,calc(100vw-2rem))] animate-pop-in overflow-hidden rounded-2xl border border-stone bg-white shadow-2xl">
          <header className="flex items-center gap-2 bg-obsidian px-4 py-3 text-alabaster">
            <PhoneCall className="size-4 text-terracotta" aria-hidden />
            <span className="flex-1 text-sm font-semibold">Veridian Softphone</span>
            <span className="font-mono text-[10px] text-alabaster/60">CTI · WebRTC</span>
            <button type="button" onClick={() => setDockOpen(false)} className="rounded-md p-1 text-alabaster/70 hover:bg-white/10" aria-label="Minimise softphone">
              <ChevronDown className="size-4" />
            </button>
          </header>

          {phase === "ringing" && call && (
            <div className="space-y-3 p-4">
              <div className="flex items-center gap-3">
                <span className="relative flex size-12 items-center justify-center rounded-full bg-emerald-500 text-white">
                  <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-50" />
                  <PhoneIncoming className="relative size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{call.callerName}</p>
                  <p className="font-mono text-xs text-ink-muted">{call.callerPhone}</p>
                  <p className="text-[11px] text-ink-subtle">{call.queueName} queue · {call.intent}</p>
                </div>
              </div>
              <ScreenPop call={call} />
              <div className="grid grid-cols-2 gap-2">
                <Button variant="danger" onClick={sp.decline}>
                  <PhoneOff className="size-4" aria-hidden /> Decline
                </Button>
                <button type="button" onClick={sp.answer} className="inline-flex h-10 items-center justify-center gap-2 rounded-brand bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700">
                  <Phone className="size-4" aria-hidden /> Answer
                </button>
              </div>
            </div>
          )}

          {phase === "dialing" && call && (
            <div className="space-y-4 p-6 text-center">
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-pine-50 text-pine">
                <PhoneCall className="size-6 animate-pulse" aria-hidden />
              </span>
              <div>
                <p className="font-semibold text-ink">Calling {call.callerName}…</p>
                <p className="font-mono text-sm text-ink-muted">{call.callerPhone}</p>
              </div>
              <Button variant="danger" className="w-full" onClick={sp.hangup}>
                <PhoneOff className="size-4" aria-hidden /> Cancel
              </Button>
            </div>
          )}

          {phase === "idle" && (
            <div className="space-y-3 p-4">
              <div className="flex items-center gap-2 rounded-xl border border-stone px-3">
                <input
                  value={number}
                  onChange={(e) => setNumber(e.target.value.replace(/[^\d+*#() -]/g, ""))}
                  onKeyDown={(e) => e.key === "Enter" && sp.dial(number)}
                  placeholder="Enter a number"
                  inputMode="tel"
                  className="h-11 flex-1 bg-transparent font-mono text-lg text-ink outline-none placeholder:font-sans placeholder:text-sm placeholder:text-ink-subtle"
                  aria-label="Phone number"
                />
                {number && (
                  <button type="button" onClick={() => setNumber((n) => n.slice(0, -1))} className="text-ink-subtle hover:text-ink" aria-label="Delete digit">
                    <Delete className="size-4" />
                  </button>
                )}
              </div>
              <Keypad onKey={(k) => setNumber((n) => (n + k).slice(0, 20))} />
              <button type="button" onClick={() => sp.dial(number)} className="flex h-11 w-full items-center justify-center gap-2 rounded-brand bg-emerald-600 font-semibold text-white hover:bg-emerald-700">
                <Phone className="size-4" aria-hidden /> Call
              </button>
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.12em] text-ink-subtle uppercase">Click-to-call</p>
                <ul className="mt-1.5 max-h-36 space-y-0.5 overflow-y-auto">
                  {contacts.map((d) => (
                    <li key={d.id}>
                      <button type="button" onClick={() => sp.dial(d.contact_phone!, { accountName: d.account_name, topic: d.title })} className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[12.5px] hover:bg-alabaster">
                        <span className="truncate font-medium text-ink">{d.account_name}</span>
                        <span className="font-mono text-[11px] text-ink-muted">{d.contact_phone}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <button type="button" onClick={sp.simulateIncoming} className="flex h-10 w-full items-center justify-center gap-2 rounded-brand border border-emerald-200 bg-emerald-50 text-sm font-semibold text-emerald-700 hover:border-emerald-400">
                <PhoneIncoming className="size-4" aria-hidden /> Simulate incoming call
              </button>
            </div>
          )}
        </section>
      )}

      {live && call && dockOpen && <LiveCallPanel call={call} />}
    </>
  );
}

function LiveCallPanel({ call }: { call: ActiveCall }) {
  const sp = useSoftphone();
  const { data, run } = useWorkspace();
  const [showKeypad, setShowKeypad] = useState(false);
  const [say, setSay] = useState("");
  const [override, setDisposition] = useState<Disposition | null>(null);
  const disposition = override ?? call.suggested;
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const acw = sp.phase === "acw";

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [call.lines.length]);

  const score = sentimentScore(call.lines, call.mood);
  const assist = matchKnowledge(call.lines, data.kb);
  const account = call.accountName ?? data.deals.find((d) => samePhone(d.contact_phone, call.callerPhone))?.account_name ?? null;
  const unpaid = data.invoices.find((i) => i.account_name === account && (i.status === "Overdue" || i.status === "Sent" || i.status === "Draft"));
  const campaign = call.campaignId ? data.campaigns.find((c) => c.id === call.campaignId) : null;
  const duration = call.answeredAt && call.endedAt ? Math.floor((call.endedAt - call.answeredAt) / 1000) : sp.elapsed;

  const payLink = async () => {
    if (!unpaid) return;
    setBusyAction("pay");
    const inv = await run({ action: () => sendPaymentLink(unpaid.id, call.callerPhone), success: `Payment link for ${unpaid.invoice_number} texted to ${call.callerPhone}` });
    if (inv) {
      sp.addAction(`Sent payment link for ${unpaid.invoice_number}`);
      sp.addLine({ speaker: "AI", text: `Secure payment link for ${unpaid.invoice_number} (${money(unpaid.amount)}) sent by SMS.` });
    }
    setBusyAction(null);
  };

  const escalate = async () => {
    setBusyAction("esc");
    const firstCaller = call.lines.find((l) => l.speaker === "Caller")?.text ?? call.intent;
    const t = await run({
      action: () =>
        createEscalationTicket({
          account_name: account ?? call.callerName,
          subject: `Live call escalation: ${firstCaller}`.slice(0, 240),
          context: call.lines.map((l) => `${l.speaker}: ${l.text}`).join("\n").slice(0, 2000),
        }),
      success: (tk) => `Critical ticket ${tk.ticket_number} opened`,
    });
    if (t) {
      sp.addAction(`Opened Critical ticket ${t.ticket_number}`);
      setDisposition("Escalated");
    }
    setBusyAction(null);
  };

  const save = async () => {
    setSaving(true);
    await sp.wrapUp(disposition, notes);
    setSaving(false);
  };

  const summary = summarizeCall({ callerName: call.callerName, accountName: account, intent: call.intent, lines: call.lines, sentiment: sentimentLabel(score), actions: call.actions, disposition });

  return (
    <aside className="fixed inset-y-0 right-0 z-[75] flex w-full max-w-[460px] animate-[slide-in_0.25s_cubic-bezier(0.2,0.7,0.2,1)] flex-col border-l border-stone bg-alabaster shadow-2xl" aria-label="Live call console">
      <header className="bg-obsidian px-5 py-4 text-alabaster">
        <div className="flex items-start gap-3">
          <span className={`mt-0.5 flex size-10 items-center justify-center rounded-full ${acw ? "bg-amber-600" : "bg-emerald-600"}`}>
            {acw ? <Sparkles className="size-5" aria-hidden /> : <PhoneCall className="size-5" aria-hidden />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{call.callerName}</p>
            <p className="font-mono text-xs text-alabaster/65">{call.callerPhone} · {call.direction}{call.queueName ? ` · ${call.queueName}` : ""}</p>
            <p className="truncate text-[11px] text-alabaster/55">{call.intent}</p>
          </div>
          <button type="button" onClick={() => sp.setDockOpen(false)} className="order-last -mr-1 rounded-md p-1 text-alabaster/60 hover:bg-white/10 hover:text-alabaster" aria-label="Minimise call panel">
            <X className="size-4" />
          </button>
          <div className="text-right">
            <p className="font-mono text-xl font-semibold tabular-nums">{formatDuration((acw ? duration : sp.elapsed) * 1000)}</p>
            <p className="flex items-center justify-end gap-1 font-mono text-[10px] text-alabaster/60">
              {acw ? "After-call work" : call.held ? "On hold" : call.recording ? <><CircleDot className="size-3 animate-pulse text-red-400" aria-hidden /> REC</> : "Not recording"}
            </p>
          </div>
        </div>

        {!acw && (
          <div className="mt-4 grid grid-cols-6 gap-1.5">
            {[
              { key: "mute", icon: call.muted ? MicOff : Mic, label: call.muted ? "Unmute" : "Mute", on: call.muted, onClick: () => sp.toggle("muted") },
              { key: "hold", icon: call.held ? Play : Pause, label: call.held ? "Resume" : "Hold", on: call.held, onClick: () => sp.toggle("held") },
              { key: "pad", icon: Grid3x3, label: "Keypad", on: showKeypad, onClick: () => setShowKeypad((s) => !s) },
              { key: "rec", icon: CircleDot, label: call.recording ? "Rec on" : "Rec off", on: call.recording, onClick: () => sp.toggle("recording") },
              { key: "xfer", icon: ArrowRightLeft, label: call.transfer === "joined" ? "Joined" : call.transfer ? "Ringing" : "Transfer", on: Boolean(call.transfer), onClick: sp.warmTransfer },
            ].map((b) => (
              <button
                key={b.key}
                type="button"
                onClick={b.onClick}
                aria-pressed={b.on}
                className={`flex flex-col items-center gap-1 rounded-lg py-2 text-[10px] font-semibold transition-colors ${b.on ? "bg-white/20 text-alabaster" : "bg-white/[0.06] text-alabaster/75 hover:bg-white/10"}`}
              >
                <b.icon className="size-4" aria-hidden />
                {b.label}
              </button>
            ))}
            <button type="button" onClick={sp.hangup} className="flex flex-col items-center gap-1 rounded-lg bg-red-600 py-2 text-[10px] font-semibold text-white hover:bg-red-700">
              <PhoneOff className="size-4" aria-hidden />
              End
            </button>
          </div>
        )}
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {showKeypad && !acw && (
          <div className="rounded-xl border border-stone bg-white p-3">
            <p className="mb-2 font-mono text-[10px] font-semibold tracking-[0.12em] text-ink-subtle uppercase">DTMF tones</p>
            <Keypad onKey={(k) => sp.addLine({ speaker: "Agent", text: `DTMF ${k} sent` })} />
          </div>
        )}

        <ScreenPop call={call} />
        <div className="rounded-xl border border-stone bg-white p-3">
          <SentimentMeter score={score} />
        </div>

        <div className="rounded-xl border border-stone bg-white">
          <p className="flex items-center gap-1.5 border-b border-stone px-3 py-2 text-xs font-semibold text-ink">
            <span className="relative flex size-1.5">
              {!acw && <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-60" />}
              <span className={`relative size-1.5 rounded-full ${acw ? "bg-stone" : "bg-red-500"}`} />
            </span>
            {acw ? "Transcript" : "Real-time transcript"}
          </p>
          <div ref={scrollRef} className="max-h-60 space-y-2 overflow-y-auto p-3" aria-live="polite">
            {call.lines.map((l, i) => (
              <div key={i} className="flex gap-2 text-[12.5px]">
                <span className="w-10 shrink-0 font-mono text-[10px] text-ink-subtle">{formatDuration(l.t * 1000).replace(/^0m /, "")}</span>
                <span className={`shrink-0 font-semibold ${l.speaker === "Caller" ? "text-terracotta-hover" : l.speaker === "Agent" ? "text-pine" : l.speaker === "Supervisor" ? "text-violet-700" : "text-amber-700"}`}>{l.speaker}</span>
                <span className="text-ink">{l.text}</span>
              </div>
            ))}
            {!acw && call.cursor < call.script.length && !call.held && (
              <p className="flex items-center gap-1.5 pl-12 text-[11px] text-ink-subtle">
                <span className="flex gap-0.5">
                  {[0, 1, 2].map((d) => (
                    <span key={d} className="size-1 animate-bounce rounded-full bg-ink-subtle" style={{ animationDelay: `${d * 120}ms` }} />
                  ))}
                </span>
                listening…
              </p>
            )}
          </div>
          {!acw && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!say.trim()) return;
                sp.addLine({ speaker: "Agent", text: say.trim() });
                setSay("");
              }}
              className="flex gap-2 border-t border-stone p-2"
            >
              <input value={say} onChange={(e) => setSay(e.target.value)} placeholder="Type what you say (adds to the transcript)…" className="h-9 flex-1 rounded-lg border border-stone px-2.5 text-[12.5px] outline-none focus:border-pine" aria-label="Agent line" />
              <button type="submit" className="flex size-9 items-center justify-center rounded-lg bg-pine text-alabaster" aria-label="Add line">
                <Send className="size-3.5" />
              </button>
            </form>
          )}
        </div>

        {!acw && (
          <div className="space-y-2">
            <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-amber-700 uppercase">
              <Sparkles className="size-3" aria-hidden /> Real-time agent assist
            </p>
            {assist.length === 0 && <p className="rounded-xl border border-dashed border-amber-200 bg-amber-50/40 p-3 text-xs text-ink-muted">Listening for topics — matching knowledge cards appear here.</p>}
            {assist.map(({ article, matched }) => (
              <div key={article.id} className="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="size-3.5 shrink-0 text-amber-700" aria-hidden />
                  <p className="flex-1 text-[12.5px] font-semibold text-ink">{article.title}</p>
                  <Pill tone="amber">“{matched}”</Pill>
                </div>
                <p className="mt-1.5 text-[12px] leading-relaxed text-ink-muted">{article.snippet}</p>
              </div>
            ))}
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" variant="outline" disabled={!unpaid} loading={busyAction === "pay"} onClick={payLink} title={unpaid ? `Text a payment link for ${unpaid.invoice_number}` : "No unpaid invoice for this caller"}>
                <CreditCard className="size-3.5" aria-hidden /> Send Payment Link
              </Button>
              <Button size="sm" variant="outline" loading={busyAction === "esc"} onClick={escalate}>
                <ShieldAlert className="size-3.5" aria-hidden /> Create Escalation Ticket
              </Button>
              {call.direction === "Outbound" && (
                <Button size="sm" variant="outline" className="col-span-2" onClick={() => sp.dropVoicemail(campaign?.voicemail_drop_template ?? data.campaigns[0]?.voicemail_drop_template ?? "Hi {first_name}, it's {agent} from Veridian — please call me back at {callback_number}.")}>
                  <Voicemail className="size-3.5" aria-hidden /> Drop voicemail{campaign ? ` · ${campaign.campaign_name}` : ""}
                </Button>
              )}
            </div>
          </div>
        )}

        {acw && (
          <div className="space-y-3 rounded-xl border border-amber-200 bg-white p-4">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <Sparkles className="size-4 text-amber-600" aria-hidden /> AI call summary
            </p>
            <p className="rounded-lg bg-amber-50/60 p-3 text-[12.5px] leading-relaxed text-ink">{summary}</p>
            <fieldset>
              <legend className="mb-2 text-[12.5px] font-semibold text-ink">Call disposition</legend>
              <div className="grid grid-cols-2 gap-2">
                {DISPOSITIONS.map((d) => (
                  <label key={d} className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone px-2.5 py-2 text-[12.5px] font-medium text-ink has-[:checked]:border-pine has-[:checked]:bg-pine-50 has-[:checked]:text-pine">
                    <input type="radio" name="disposition" value={d} checked={disposition === d} onChange={() => setDisposition(d)} className="accent-[#0B3B2D]" />
                    {d}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="block text-[12.5px] font-semibold text-ink">
              Agent notes
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Optional — appended to the AI summary" className="mt-1 w-full rounded-lg border border-stone p-2.5 text-[12.5px] font-normal outline-none focus:border-pine" />
            </label>
            {(disposition === "Sale Closed" || disposition === "Escalated") && (
              <p className="rounded-lg bg-pine-50 p-2.5 text-[11.5px] text-pine">
                {disposition === "Sale Closed" ? "Active Flow rules will move the account's open deal to Closed Won and send its invoice." : "Active Flow rules will open a Critical ticket with this transcript."}
              </p>
            )}
            <Button variant="primary" className="w-full" loading={saving} onClick={save}>
              Save call log & go Available
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
}
