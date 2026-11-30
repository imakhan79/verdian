"use client";

import { Activity, Bot, Headset, KanbanSquare, PhoneCall, ReceiptText, TrendingUp, Trophy, Workflow } from "lucide-react";
import { money, moneyCompact, relativeTime, slaRemaining } from "@/lib/workspace/format";
import { OPEN_STAGES, type ActivityModule } from "@/lib/workspace/types";
import type { View } from "./modules";
import { useShell } from "./shell-context";
import { Card } from "./ui";
import { useNow, useWorkspace } from "./WorkspaceProvider";

const MODULE_STYLE: Record<ActivityModule, { icon: React.ComponentType<{ className?: string }>; tint: string; view: View }> = {
  sales: { icon: KanbanSquare, tint: "bg-terracotta-50 text-terracotta", view: "sales" },
  service: { icon: Headset, tint: "bg-emerald-50 text-emerald-600", view: "service" },
  finance: { icon: ReceiptText, tint: "bg-amber-50 text-amber-700", view: "finance" },
  flow: { icon: Workflow, tint: "bg-violet-50 text-violet-700", view: "flow" },
  agents: { icon: Bot, tint: "bg-stone/60 text-ink", view: "agents" },
  system: { icon: Activity, tint: "bg-pine-50 text-pine", view: "overview" },
  voice: { icon: PhoneCall, tint: "bg-teal-50 text-teal-700", view: "calls" },
};

function lastMonths(n: number, now: Date) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1);
    return { key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, label: d.toLocaleDateString("en-US", { month: "short" }) };
  });
}

export function ExecutiveOverview() {
  const { data } = useWorkspace();
  const { go, openAccount } = useShell();
  const now = useNow(30_000);

  const open = data.deals.filter((d) => (OPEN_STAGES as readonly string[]).includes(d.stage));
  const pipeline = open.reduce((s, d) => s + d.amount, 0);
  const weighted = open.reduce((s, d) => s + (d.amount * d.ai_win_probability) / 100, 0);
  const won = data.deals.filter((d) => d.stage === "Closed Won");
  const wonTotal = won.reduce((s, d) => s + d.amount, 0);
  const openTickets = data.tickets.filter((t) => t.status !== "Resolved");
  const breaching = now ? openTickets.filter((t) => slaRemaining(t.created_at, t.priority, now) < 0).length : 0;
  const unpaid = data.invoices.filter((i) => i.status === "Sent" || i.status === "Overdue");
  const unpaidTotal = unpaid.reduce((s, i) => s + i.amount, 0);
  const overdue = unpaid.filter((i) => i.status === "Overdue");
  const activeAgents = data.agents.filter((a) => a.status === "Active");
  const agentTasks = activeAgents.reduce((s, a) => s + a.tasks_completed, 0);

  const kpis = [
    { label: "Total Pipeline Value", value: moneyCompact(pipeline), sub: `${open.length} open deals · ${moneyCompact(weighted)} weighted`, icon: TrendingUp, view: "sales" as View, accent: "text-pine" },
    { label: "Closed-Won Revenue", value: moneyCompact(wonTotal), sub: `${won.length} deals won`, icon: Trophy, view: "sales" as View, accent: "text-emerald-600" },
    { label: "Open Support Tickets", value: String(openTickets.length), sub: breaching ? `${breaching} breaching SLA` : "All within SLA", icon: Headset, view: "service" as View, accent: breaching ? "text-red-600" : "text-emerald-600" },
    { label: "Unpaid Invoices", value: moneyCompact(unpaidTotal), sub: `${unpaid.length} invoices · ${overdue.length} overdue`, icon: ReceiptText, view: "finance" as View, accent: overdue.length ? "text-terracotta" : "text-pine" },
    { label: "Active AI Agent Tasks", value: agentTasks.toLocaleString("en-US"), sub: `${activeAgents.length} of ${data.agents.length} agents active`, icon: Bot, view: "agents" as View, accent: "text-amber-600" },
  ];

  const months = lastMonths(6, now ? new Date(now) : new Date(2026, 10, 1));
  const series = months.map((m) => ({
    ...m,
    booked: won.filter((d) => d.created_at.startsWith(m.key)).reduce((s, d) => s + d.amount, 0),
    collected: data.invoices.filter((i) => i.status === "Paid" && i.created_at.startsWith(m.key)).reduce((s, i) => s + i.amount, 0),
  }));
  const max = Math.max(1, ...series.flatMap((s) => [s.booked, s.collected]));

  const stages = (["Discovery", "Proposal", "Negotiation"] as const).map((stage) => {
    const ds = open.filter((d) => d.stage === stage);
    return { stage, count: ds.length, value: ds.reduce((s, d) => s + d.amount, 0) };
  });
  const stageMax = Math.max(1, ...stages.map((s) => s.value));

  const topAccounts = Object.entries(
    data.deals.reduce<Record<string, number>>((acc, d) => {
      if (d.stage !== "Closed Lost") acc[d.account_name] = (acc[d.account_name] ?? 0) + d.amount;
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={() => go(k.view)}
            className="group relative overflow-hidden rounded-2xl border border-white/70 bg-white/70 p-5 text-left shadow-[0_20px_40px_-28px_rgba(11,59,45,0.45)] backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-pine/20"
          >
            <span aria-hidden className="absolute -top-10 -right-10 size-28 rounded-full bg-pine/5 transition-transform group-hover:scale-125" />
            <div className="flex items-center justify-between">
              <p className="text-[12.5px] font-medium text-ink-muted">{k.label}</p>
              <k.icon className={`size-4 ${k.accent}`} aria-hidden />
            </div>
            <p className="mt-3 font-mono text-[1.75rem] leading-none font-semibold tracking-tight text-ink">{k.value}</p>
            <p className={`mt-2 text-xs font-medium ${k.accent}`}>{k.sub}</p>
          </button>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="p-6 xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold text-ink">Revenue: booked vs collected</h2>
              <p className="text-sm text-ink-muted">Last 6 months, from Closed Won deals and Paid invoices</p>
            </div>
            <div className="flex gap-4 text-xs text-ink-muted">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-pine" /> Booked</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-terracotta" /> Collected</span>
            </div>
          </div>
          <div className="mt-8 flex h-56 items-end gap-3 sm:gap-6" role="img" aria-label={`Booked and collected revenue by month: ${series.map((s) => `${s.label} booked ${money(s.booked)}, collected ${money(s.collected)}`).join("; ")}`}>
            {series.map((s) => (
              <div key={s.key} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <div className="flex h-full w-full items-end justify-center gap-1.5">
                  {[
                    { v: s.booked, cls: "bg-pine", name: "Booked" },
                    { v: s.collected, cls: "bg-terracotta", name: "Collected" },
                  ].map((b) => (
                    <div key={b.name} className="group relative flex h-full max-w-7 flex-1 items-end">
                      <div className={`w-full rounded-t-md ${b.cls} transition-all duration-500`} style={{ height: `${Math.max(b.v ? 4 : 1, (b.v / max) * 100)}%`, opacity: b.v ? 1 : 0.2 }} />
                      <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 rounded bg-obsidian px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-alabaster group-hover:block">
                        {b.name} {moneyCompact(b.v)}
                      </span>
                    </div>
                  ))}
                </div>
                <span className="font-mono text-[11px] text-ink-subtle">{s.label}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold text-ink">Pipeline by stage</h2>
          <p className="text-sm text-ink-muted">{money(pipeline)} open</p>
          <ul className="mt-6 space-y-5">
            {stages.map((s) => (
              <li key={s.stage}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-ink">{s.stage}</span>
                  <span className="font-mono text-xs text-ink-muted">{s.count} · {moneyCompact(s.value)}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-alabaster">
                  <div className="h-full rounded-full bg-pine transition-all duration-500" style={{ width: `${(s.value / stageMax) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <h3 className="mt-8 text-sm font-semibold text-ink">Top accounts</h3>
          <ul className="mt-3 space-y-2">
            {topAccounts.map(([name, value]) => (
              <li key={name}>
                <button type="button" onClick={() => openAccount(name)} className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-alabaster">
                  <span className="font-medium text-ink underline-offset-2 hover:underline">{name}</span>
                  <span className="font-mono text-xs text-ink-muted">{moneyCompact(value)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between border-b border-stone px-6 py-4">
            <h2 className="flex items-center gap-2 font-semibold text-ink">
              <Activity className="size-4 text-pine" aria-hidden /> Cross-app activity
            </h2>
            <span className="flex items-center gap-1.5 font-mono text-[11px] text-emerald-600">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative size-1.5 rounded-full bg-emerald-500" />
              </span>
              live
            </span>
          </div>
          <ul className="max-h-[420px] divide-y divide-stone/70 overflow-y-auto">
            {data.activity.slice(0, 25).map((e) => {
              const st = MODULE_STYLE[e.module];
              return (
                <li key={e.id}>
                  <button type="button" onClick={() => go(st.view)} className="flex w-full items-start gap-3 px-6 py-3 text-left hover:bg-alabaster/60">
                    <span className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg ${st.tint}`}>
                      <st.icon className="size-3.5" />
                    </span>
                    <span className="flex-1 text-sm text-ink">{e.summary}</span>
                    <span className="shrink-0 font-mono text-[11px] text-ink-subtle">{now ? relativeTime(e.created_at, now) : ""}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="p-6">
          <h2 className="flex items-center gap-2 font-semibold text-ink">
            <Bot className="size-4 text-amber-600" aria-hidden /> Digital labor
          </h2>
          <ul className="mt-5 space-y-4">
            {data.agents.map((a) => (
              <li key={a.id}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-ink">{a.name}</span>
                  <span className={`font-mono text-[11px] ${a.status === "Active" ? "text-emerald-600" : "text-ink-subtle"}`}>{a.status}</span>
                </div>
                <p className="text-xs text-ink-muted">{a.role_type}</p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-alabaster">
                    <div className="h-full rounded-full bg-amber-500" style={{ width: `${a.accuracy_score}%` }} />
                  </div>
                  <span className="font-mono text-[11px] text-ink">{a.accuracy_score}%</span>
                </div>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => go("agents")} className="mt-6 text-sm font-semibold text-terracotta hover:text-terracotta-hover">
            Open Agent Studio →
          </button>
        </Card>
      </div>
    </div>
  );
}
