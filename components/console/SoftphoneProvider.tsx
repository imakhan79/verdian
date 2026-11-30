"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { logCall, setPresence } from "@/app/actions/contactCenter";
import { playHangup, startIncomingRing, startRingback } from "@/lib/console/audio";
import { firstName, samePhone, sentimentLabel, sentimentScore, summarizeCall } from "@/lib/console/intel";
import { INBOUND_SCENARIOS, VOICEMAIL_SCRIPT, outboundScript, type ScriptLine } from "@/lib/console/scenarios";
import type { CallDirection, Disposition, Presence, RosterAgent, TranscriptLine } from "@/lib/workspace/types";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";

export type Phase = "idle" | "ringing" | "dialing" | "active" | "acw";

export type ActiveCall = {
  sid: string;
  direction: CallDirection;
  callerName: string;
  callerPhone: string;
  accountName: string | null;
  queueName: string | null;
  intent: string;
  suggested: Disposition;
  script: ScriptLine[];
  cursor: number;
  lines: TranscriptLine[];
  mood: number;
  ringStartedAt: number;
  answeredAt: number | null;
  endedAt: number | null;
  muted: boolean;
  held: boolean;
  recording: boolean;
  transfer: null | "ringing" | "joined";
  actions: string[];
  campaignId: string | null;
  voicemail: boolean;
};

type DialOptions = { name?: string; accountName?: string | null; topic?: string; campaignId?: string; voicemail?: boolean };

type Ctx = {
  phase: Phase;
  call: ActiveCall | null;
  self: RosterAgent | null;
  elapsed: number;
  simulateIncoming: () => void;
  answer: () => void;
  decline: () => void;
  dial: (phone: string, opts?: DialOptions) => void;
  hangup: () => void;
  toggle: (key: "muted" | "held" | "recording") => void;
  warmTransfer: () => void;
  addLine: (line: Omit<TranscriptLine, "t">) => void;
  addAction: (label: string) => void;
  dropVoicemail: (template: string) => void;
  wrapUp: (disposition: Disposition, notes: string) => Promise<boolean>;
  changePresence: (status: Presence) => void;
  dockOpen: boolean;
  setDockOpen: (open: boolean) => void;
};

const SoftphoneContext = createContext<Ctx | null>(null);

export function useSoftphone() {
  const ctx = useContext(SoftphoneContext);
  if (!ctx) throw new Error("useSoftphone must be used inside <SoftphoneProvider>");
  return ctx;
}

const sid = () => `CA${Array.from({ length: 24 }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("")}`;

export function SoftphoneProvider({ children }: { children: React.ReactNode }) {
  const { data, run, notify } = useWorkspace();
  const [phase, setPhase] = useState<Phase>("idle");
  const [call, setCall] = useState<ActiveCall | null>(null);
  const [dockOpen, setDockOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const stopSound = useRef<(() => void) | null>(null);
  const scenarioIdx = useRef(0);
  const self = data.roster.find((r) => r.is_self) ?? null;
  const selfRef = useRef(self);
  useEffect(() => {
    selfRef.current = self;
  }, [self]);

  const silence = () => {
    stopSound.current?.();
    stopSound.current = null;
  };

  const presence = useCallback(
    (status: Presence, topic?: string | null) => {
      const me = selfRef.current;
      if (!me) return;
      void run({
        optimistic: { roster: [{ ...me, presence_status: status, current_call_topic: status === "On Call" ? (topic ?? null) : null, status_since: new Date().toISOString() }] },
        rollback: { roster: [me] },
        action: () => setPresence(status, topic),
      });
    },
    [run],
  );

  // Live call timer.
  useEffect(() => {
    if (phase !== "active" || !call?.answeredAt) return;
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - (call.answeredAt ?? Date.now())) / 1000)), 500);
    return () => clearInterval(id);
  }, [phase, call?.answeredAt]);

  // Stream the scripted conversation line by line (paused while on hold).
  useEffect(() => {
    if (phase !== "active" || !call || call.held || call.cursor >= call.script.length) return;
    const next = call.script[call.cursor];
    const id = setTimeout(() => {
      setCall((c) => {
        if (!c || c.cursor !== call.cursor) return c;
        const t = c.answeredAt ? Math.floor((Date.now() - c.answeredAt) / 1000) : 0;
        return { ...c, cursor: c.cursor + 1, mood: c.mood + (next.mood ?? 0), lines: [...c.lines, { t, speaker: next.speaker, text: next.text }] };
      });
    }, next.delay * 1000);
    return () => clearTimeout(id);
  }, [phase, call]);

  useEffect(() => () => silence(), []);

  const busy = phase !== "idle";

  const simulateIncoming = useCallback(() => {
    if (busy) {
      notify("Finish your current call before taking another.", "error");
      return;
    }
    const s = INBOUND_SCENARIOS[scenarioIdx.current % INBOUND_SCENARIOS.length];
    scenarioIdx.current += 1;
    setCall({
      sid: sid(),
      direction: "Inbound",
      callerName: s.callerName,
      callerPhone: s.callerPhone,
      accountName: s.accountName,
      queueName: s.queueName,
      intent: s.intent,
      suggested: s.suggested,
      script: s.script,
      cursor: 0,
      lines: [{ t: 0, speaker: "AI", text: `IVR: caller selected ${s.ivr} (${s.queueName}). Intent detected: ${s.intent}.` }],
      mood: 0,
      ringStartedAt: Date.now(),
      answeredAt: null,
      endedAt: null,
      muted: false,
      held: false,
      recording: true,
      transfer: null,
      actions: [],
      campaignId: null,
      voicemail: false,
    });
    setPhase("ringing");
    setDockOpen(true);
    silence();
    stopSound.current = startIncomingRing();
  }, [busy, notify]);

  const answer = useCallback(() => {
    if (phase !== "ringing" || !call) return;
    silence();
    setElapsed(0);
    setCall({ ...call, answeredAt: Date.now() });
    setPhase("active");
    presence("On Call", `${call.intent}${call.accountName ? ` · ${call.accountName}` : ""}`);
  }, [phase, call, presence]);

  const decline = useCallback(() => {
    if (phase !== "ringing" || !call) return;
    silence();
    const queue = data.queues.find((q) => q.queue_name === call.queueName);
    const waited = Math.floor((Date.now() - call.ringStartedAt) / 1000);
    setPhase("idle");
    setCall(null);
    if (queue?.callback_enabled) {
      void run({
        action: () =>
          logCall({
            caller_name: call.callerName,
            caller_phone: call.callerPhone,
            account_name: call.accountName,
            direction: "AI Handover",
            queue_name: call.queueName,
            duration_seconds: 0,
            wait_seconds: waited,
            sentiment: "Neutral",
            disposition: "Callback Scheduled",
            transcript: [...call.lines, { t: 0, speaker: "AI", text: "No agent answered — automatic callback offered and accepted." }],
            ai_summary: `${call.callerName} was not answered within the ring window; the AI agent scheduled an automatic callback (${call.queueName} queue).`,
          }),
        success: `Missed call from ${call.callerName} — auto-callback scheduled`,
      });
    } else {
      notify(`Call from ${call.callerName} declined.`, "info");
    }
  }, [phase, call, data.queues, run, notify]);

  // Unanswered incoming calls roll to an automatic callback (or are dismissed) after 30 seconds.
  useEffect(() => {
    if (phase !== "ringing") return;
    const id = setTimeout(decline, 30_000);
    return () => clearTimeout(id);
  }, [phase, decline]);

  const dial = useCallback(
    (phoneNumber: string, opts: DialOptions = {}) => {
      if (busy) {
        notify("You're already on a call.", "error");
        return;
      }
      const digits = phoneNumber.replace(/[^\d+]/g, "");
      if (digits.replace(/\D/g, "").length < 3) {
        notify("Enter a phone number to dial.", "error");
        return;
      }
      const deal = data.deals.find((d) => samePhone(d.contact_phone, phoneNumber));
      const accountName = opts.accountName ?? deal?.account_name ?? null;
      const name = opts.name ?? (deal?.contact_email ? firstName(deal.contact_email.split("@")[0].replace(/[._-]/g, " ")) : accountName ? `${accountName} contact` : phoneNumber);
      const topic = opts.topic ?? deal?.title ?? "your account";
      const voicemail = opts.voicemail ?? false;
      setCall({
        sid: sid(),
        direction: "Outbound",
        callerName: name.charAt(0).toUpperCase() + name.slice(1),
        callerPhone: phoneNumber,
        accountName,
        queueName: opts.campaignId ? "Outbound Dialer" : "Sales",
        intent: opts.campaignId ? `Dialer campaign · ${topic}` : `Outbound call · ${topic}`,
        suggested: voicemail ? "Voicemail Left" : "Callback Scheduled",
        script: voicemail ? VOICEMAIL_SCRIPT : outboundScript(firstName(name), topic),
        cursor: 0,
        lines: [],
        mood: 0,
        ringStartedAt: Date.now(),
        answeredAt: null,
        endedAt: null,
        muted: false,
        held: false,
        recording: true,
        transfer: null,
        actions: [],
        campaignId: opts.campaignId ?? null,
        voicemail,
      });
      setPhase("dialing");
      setDockOpen(true);
      silence();
      stopSound.current = startRingback();
      setTimeout(() => {
        silence();
        setElapsed(0);
        setCall((c) => (c ? { ...c, answeredAt: Date.now() } : c));
        setPhase((p) => (p === "dialing" ? "active" : p));
        presence("On Call", `Outbound · ${accountName ?? phoneNumber}`);
      }, 3200);
    },
    [busy, data.deals, notify, presence],
  );

  const hangup = useCallback(() => {
    if (phase === "dialing") {
      silence();
      setPhase("idle");
      setCall(null);
      presence("Available");
      return;
    }
    if (phase !== "active" || !call) return;
    playHangup();
    setCall({ ...call, endedAt: Date.now(), held: false });
    setPhase("acw");
    presence("After-Call Work");
  }, [phase, call, presence]);

  const toggle = useCallback((key: "muted" | "held" | "recording") => {
    setCall((c) => (c ? { ...c, [key]: !c[key] } : c));
  }, []);

  const addLine = useCallback((line: Omit<TranscriptLine, "t">) => {
    setCall((c) => {
      if (!c) return c;
      const t = c.answeredAt ? Math.floor((Date.now() - c.answeredAt) / 1000) : 0;
      return { ...c, lines: [...c.lines, { ...line, t }] };
    });
  }, []);

  const addAction = useCallback((label: string) => setCall((c) => (c ? { ...c, actions: [...c.actions, label] } : c)), []);

  const warmTransfer = useCallback(() => {
    if (!call || call.transfer) return;
    setCall({ ...call, transfer: "ringing", held: true });
    addLine({ speaker: "AI", text: "Warm transfer: caller placed on hold, ringing the on-duty supervisor…" });
    setTimeout(() => {
      setCall((c) => (c ? { ...c, transfer: "joined", held: false, actions: [...c.actions, "Warm transfer to supervisor"] } : c));
      addLine({ speaker: "Supervisor", text: "Hi, I'm the duty supervisor — I've read the context and I'm joining to help." });
    }, 2500);
  }, [call, addLine]);

  const dropVoicemail = useCallback(
    (template: string) => {
      if (!call) return;
      const text = template
        .replaceAll("{first_name}", firstName(call.callerName))
        .replaceAll("{agent}", "your Veridian team")
        .replaceAll("{callback_number}", "+1 (800) 555-0100")
        .replaceAll("{invoice_number}", "your open invoice");
      addLine({ speaker: "Agent", text: `Voicemail dropped: “${text}”` });
      addAction("Voicemail dropped");
      setCall((c) => (c ? { ...c, suggested: "Voicemail Left", endedAt: Date.now() } : c));
      playHangup();
      setPhase("acw");
      presence("After-Call Work");
    },
    [call, addLine, addAction, presence],
  );

  const wrapUp = useCallback(
    async (disposition: Disposition, notes: string) => {
      if (!call) return false;
      const duration = call.answeredAt ? Math.max(1, Math.floor(((call.endedAt ?? Date.now()) - call.answeredAt) / 1000)) : 0;
      const sentiment = sentimentLabel(sentimentScore(call.lines, call.mood));
      const summary = summarizeCall({
        callerName: call.callerName,
        accountName: call.accountName,
        intent: call.intent,
        lines: call.lines,
        sentiment,
        actions: call.actions,
        disposition,
      });
      const saved = await run({
        action: () =>
          logCall({
            caller_name: call.callerName,
            caller_phone: call.callerPhone,
            account_name: call.accountName,
            direction: call.direction,
            queue_name: call.queueName,
            duration_seconds: duration,
            wait_seconds: call.direction === "Inbound" ? Math.max(0, Math.floor(((call.answeredAt ?? call.ringStartedAt) - call.ringStartedAt) / 1000)) : 0,
            sentiment,
            disposition,
            transcript: call.lines,
            ai_summary: notes.trim() ? `${summary} Agent notes: ${notes.trim()}` : summary,
            campaign_id: call.campaignId,
          }),
        success: `Call with ${call.callerName} saved · ${disposition}`,
      });
      if (!saved) return false;
      setPhase("idle");
      setCall(null);
      presence("Available");
      return true;
    },
    [call, run, presence],
  );

  const changePresence = useCallback(
    (status: Presence) => {
      if (busy && status !== "On Call") {
        notify("Your status follows the call until you finish wrap-up.", "info");
        return;
      }
      presence(status);
    },
    [busy, notify, presence],
  );

  const value = useMemo<Ctx>(
    () => ({ phase, call, self, elapsed, simulateIncoming, answer, decline, dial, hangup, toggle, warmTransfer, addLine, addAction, dropVoicemail, wrapUp, changePresence, dockOpen, setDockOpen }),
    [phase, call, self, elapsed, simulateIncoming, answer, decline, dial, hangup, toggle, warmTransfer, addLine, addAction, dropVoicemail, wrapUp, changePresence, dockOpen],
  );

  return <SoftphoneContext.Provider value={value}>{children}</SoftphoneContext.Provider>;
}
