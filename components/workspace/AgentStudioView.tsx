"use client";

import { Bot, Headset, MessageSquareText, ReceiptText, Sparkles, Telescope, Wand2 } from "lucide-react";
import { setAgentStatus } from "@/app/actions/workspace";
import { relativeTime } from "@/lib/workspace/format";
import type { Agent, AgentRole } from "@/lib/workspace/types";
import { useShell } from "./shell-context";
import { Button, Card, Pill, Toggle } from "./ui";
import { useNow, useWorkspace } from "./WorkspaceProvider";

const ROLE: Record<AgentRole, { icon: React.ComponentType<{ className?: string }>; prompt: string; scope: string }> = {
  "SDR Prospecting Agent": { icon: Telescope, prompt: "Which deals are at risk?", scope: "Enriches new deals, researches buyers and runs outbound sequences." },
  "Tier-1 Support Agent": { icon: Headset, prompt: "How is the support queue?", scope: "Drafts grounded replies, triages priority and resolves routine cases." },
  "Billing & Collections Agent": { icon: ReceiptText, prompt: "Show overdue invoices", scope: "Chases overdue invoices and reconciles payments against Books." },
  "Data Hygiene Agent": { icon: Wand2, prompt: "How are my agents performing?", scope: "De-duplicates accounts and keeps CRM fields complete and consistent." },
};

function AccuracyRing({ value }: { value: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 64 64" className="size-16 -rotate-90" role="img" aria-label={`${value}% accuracy`}>
      <circle cx="32" cy="32" r={r} fill="none" stroke="#E2E0D8" strokeWidth="6" />
      <circle cx="32" cy="32" r={r} fill="none" stroke="#D97706" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} className="transition-all duration-700" />
    </svg>
  );
}

export function AgentStudioView() {
  const { data, run } = useWorkspace();
  const { openCopilot } = useShell();
  const now = useNow(30_000);

  const toggle = (a: Agent, active: boolean) =>
    run({
      optimistic: { agents: [{ ...a, status: active ? "Active" : "Paused" }] },
      rollback: { agents: [a] },
      action: () => setAgentStatus(a.id, active ? "Active" : "Paused"),
      success: `${a.name} ${active ? "resumed" : "paused"}`,
    });

  const total = data.agents.reduce((s, a) => s + a.tasks_completed, 0);
  const avg = data.agents.length ? data.agents.reduce((s, a) => s + a.accuracy_score, 0) / data.agents.length : 0;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-obsidian p-6 text-alabaster sm:p-8">
        <div aria-hidden className="bg-grid absolute inset-0 opacity-[0.12] invert" />
        <div aria-hidden className="absolute -top-20 -right-10 size-64 rounded-full bg-amber-600/25 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-amber-500 uppercase">Digital labor</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em]">Your autonomous agent workforce</h2>
            <p className="mt-1 max-w-xl text-sm text-alabaster/65">Agents act inside the guardrails of your automations. Pause one and every rule that depends on it skips gracefully.</p>
          </div>
          <dl className="flex gap-8">
            <div>
              <dt className="text-xs text-alabaster/55">Tasks completed</dt>
              <dd className="font-mono text-2xl font-semibold">{total.toLocaleString("en-US")}</dd>
            </div>
            <div>
              <dt className="text-xs text-alabaster/55">Avg. accuracy</dt>
              <dd className="font-mono text-2xl font-semibold">{avg.toFixed(1)}%</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {data.agents.map((a) => {
          const role = ROLE[a.role_type];
          const recent = data.activity.filter((e) => e.summary.includes(a.name)).slice(0, 3);
          const active = a.status === "Active";
          return (
            <Card key={a.id} className={`flex flex-col p-6 transition-opacity ${active ? "" : "opacity-80"}`}>
              <div className="flex items-start gap-4">
                <span className={`flex size-12 shrink-0 items-center justify-center rounded-brand ${active ? "bg-amber-600 text-white" : "bg-stone text-ink-muted"}`}>
                  <role.icon className="size-6" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-ink">{a.name}</h3>
                    <Pill tone={active ? "mint" : "neutral"}>{a.status}</Pill>
                  </div>
                  <p className="text-sm text-ink-muted">{a.role_type}</p>
                </div>
                <Toggle checked={active} onChange={(v) => toggle(a, v)} label={`${active ? "Pause" : "Resume"} ${a.name}`} />
              </div>
              <p className="mt-4 text-sm text-ink-muted">{role.scope}</p>

              <div className="mt-5 flex items-center gap-5 rounded-xl bg-alabaster p-4">
                <div className="relative">
                  <AccuracyRing value={a.accuracy_score} />
                  <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] font-semibold text-ink">{Math.round(a.accuracy_score)}%</span>
                </div>
                <dl className="grid flex-1 grid-cols-2 gap-3">
                  <div>
                    <dt className="text-[11px] text-ink-muted">Tasks completed</dt>
                    <dd className="font-mono text-lg font-semibold text-ink">{a.tasks_completed.toLocaleString("en-US")}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-ink-muted">Accuracy score</dt>
                    <dd className="font-mono text-lg font-semibold text-ink">{a.accuracy_score}%</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5 flex-1">
                <p className="font-mono text-[10px] font-semibold tracking-[0.12em] text-ink-subtle uppercase">Recent actions</p>
                {recent.length ? (
                  <ul className="mt-2 space-y-1.5">
                    {recent.map((e) => (
                      <li key={e.id} className="flex gap-2 text-[13px] text-ink">
                        <Bot className="mt-0.5 size-3.5 shrink-0 text-amber-600" aria-hidden />
                        <span className="flex-1">{e.summary}</span>
                        <span className="font-mono text-[11px] text-ink-subtle">{now ? relativeTime(e.created_at, now) : ""}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-[13px] text-ink-subtle">No actions logged yet in this workspace.</p>
                )}
              </div>

              <div className="mt-5 flex gap-2">
                <Button variant="outline" size="sm" className="border-amber-200 bg-amber-50 text-amber-700 hover:border-amber-400 hover:text-amber-800" onClick={() => openCopilot({ agent: a, prompt: role.prompt })}>
                  <MessageSquareText className="size-3.5" aria-hidden /> Test in Co-Pilot
                </Button>
                <Button variant="ghost" size="sm" onClick={() => openCopilot({ agent: a })}>
                  <Sparkles className="size-3.5" aria-hidden /> Custom prompt
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
