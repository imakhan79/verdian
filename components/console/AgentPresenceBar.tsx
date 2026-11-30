"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, PhoneIncoming, Users } from "lucide-react";
import { PRESENCE, type Presence } from "@/lib/workspace/types";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { PresenceDot } from "./SupervisorWallboardView";
import { useSoftphone } from "./SoftphoneProvider";

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.round(s % 60)).padStart(2, "0")}`;

/** Presence selector, live queue counter and "Simulate Incoming Call" for the console top bar. */
export function AgentPresenceBar() {
  const { data } = useWorkspace();
  const sp = useSoftphone();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const status: Presence = sp.self?.presence_status ?? "Offline";

  useEffect(() => {
    const close = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const waiting = data.queues.reduce((s, q) => s + q.waiting_calls, 0);
  const recentInbound = data.calls.filter((c) => c.direction !== "Outbound").slice(0, 20);
  const avgWait = recentInbound.length ? recentInbound.reduce((s, c) => s + c.wait_seconds, 0) / recentInbound.length : 0;

  return (
    <div className="flex items-center gap-2">
      <div className="relative" ref={ref}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="listbox"
          className="inline-flex h-9 items-center gap-2 rounded-brand border border-stone bg-white px-3 text-sm font-semibold text-ink hover:border-pine/40"
        >
          <PresenceDot status={status} />
          <span className="hidden sm:inline">{status}</span>
          <ChevronDown className="size-3.5 text-ink-subtle" aria-hidden />
        </button>
        {open && (
          <ul role="listbox" aria-label="Your presence" className="absolute top-11 right-0 z-50 w-52 animate-pop-in rounded-xl border border-stone bg-white p-1.5 shadow-xl">
            {PRESENCE.map((p) => (
              <li key={p}>
                <button
                  type="button"
                  role="option"
                  aria-selected={p === status}
                  onClick={() => {
                    sp.changePresence(p);
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-ink hover:bg-alabaster"
                >
                  <PresenceDot status={p} />
                  <span className="flex-1">{p}</span>
                  {p === status && <Check className="size-4 text-pine" aria-hidden />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <span className="hidden h-9 items-center gap-1.5 rounded-brand bg-obsidian px-3 font-mono text-[12px] text-alabaster lg:inline-flex" title="Calls waiting across all queues">
        <Users className="size-3.5 text-emerald-400" aria-hidden />
        <span className={waiting > 2 ? "text-terracotta" : ""}>{waiting} Waiting</span>
        <span className="text-alabaster/40">•</span>
        {clock(avgWait)} Avg Wait
      </span>
      <button
        type="button"
        onClick={sp.simulateIncoming}
        disabled={sp.phase !== "idle"}
        className="inline-flex h-9 items-center gap-1.5 rounded-brand bg-emerald-600 px-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
      >
        <PhoneIncoming className="size-4" aria-hidden />
        <span className="hidden xl:inline">Simulate Incoming Call</span>
      </button>
    </div>
  );
}
