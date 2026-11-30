"use client";

import { useState } from "react";
import { CircleCheck, Globe, Headset, Mail, MessageCircle, MessageSquare, Phone, PhoneCall, Plus, Sparkles, Timer, Wand2 } from "lucide-react";
import { createTicket, generateTicketDraft, updateTicket } from "@/app/actions/workspace";
import { useSoftphone } from "@/components/console/SoftphoneProvider";
import { formatDuration, relativeTime, slaRemaining } from "@/lib/workspace/format";
import { TICKET_CHANNELS, TICKET_PRIORITIES, TICKET_STATUSES, type Ticket, type TicketChannel, type TicketPriority, type TicketStatus } from "@/lib/workspace/types";
import { PRIORITY_TONE, TICKET_TONE } from "./Customer360Drawer";
import { useShell } from "./shell-context";
import { Button, Card, Dialog, EmptyState, Label, Pill, inputCls } from "./ui";
import { useNow, useWorkspace } from "./WorkspaceProvider";

const CHANNEL_ICON: Record<TicketChannel, React.ComponentType<{ className?: string }>> = {
  Email: Mail,
  "Live Chat": MessageSquare,
  Voice: Phone,
  Portal: Globe,
  WhatsApp: MessageCircle,
};

const PRIORITY_RANK: Record<TicketPriority, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

type Filter = "open" | TicketStatus;

function SlaTimer({ ticket, now }: { ticket: Ticket; now: number | null }) {
  if (ticket.status === "Resolved") return <span className="font-mono text-[11px] text-emerald-600">met</span>;
  if (!now) return <span className="font-mono text-[11px] text-ink-subtle">—</span>;
  const left = slaRemaining(ticket.created_at, ticket.priority, now);
  const breached = left < 0;
  const urgent = !breached && left < 30 * 60_000;
  return (
    <span className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold tabular-nums ${breached ? "text-red-600" : urgent ? "text-amber-600" : "text-ink-muted"}`}>
      <Timer className="size-3" aria-hidden />
      {breached ? `-${formatDuration(left)}` : formatDuration(left)}
    </span>
  );
}

export function ServiceDeskView() {
  const { data, run } = useWorkspace();
  const { openAccount } = useShell();
  const { dial } = useSoftphone();
  const now = useNow(1000);
  const phoneFor = (account: string) => data.deals.find((d) => d.account_name === account && d.contact_phone)?.contact_phone ?? null;
  const [filter, setFilter] = useState<Filter>("open");
  const [channel, setChannel] = useState<TicketChannel | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drafting, setDrafting] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [edits, setEdits] = useState<Record<string, string>>({});

  const tickets = data.tickets
    .filter((t) => (filter === "open" ? t.status !== "Resolved" : t.status === filter) && (channel === "all" || t.channel === channel))
    .sort((a, b) => (a.status === "Resolved" ? 1 : 0) - (b.status === "Resolved" ? 1 : 0) || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || a.created_at.localeCompare(b.created_at));

  const selected = data.tickets.find((t) => t.id === selectedId) ?? tickets[0] ?? null;
  const counts: Record<Filter, number> = {
    open: data.tickets.filter((t) => t.status !== "Resolved").length,
    Open: 0,
    "AI Triaged": 0,
    "In Progress": 0,
    Resolved: 0,
  };
  data.tickets.forEach((t) => counts[t.status]++);

  const draft = async (t: Ticket) => {
    setDrafting(t.id);
    await run({ action: () => generateTicketDraft(t.id), success: `AI draft ready for ${t.ticket_number}` });
    setDrafting(null);
  };

  const patch = (t: Ticket, changes: Partial<Pick<Ticket, "status" | "priority" | "ai_suggested_reply">>, success: string) =>
    run({ optimistic: { tickets: [{ ...t, ...changes }] }, rollback: { tickets: [t] }, action: () => updateTicket(t.id, changes), success });

  const resolve = (t: Ticket) => {
    const edited = edits[t.id];
    const changes: Partial<Ticket> = { status: "Resolved" };
    if (edited !== undefined && edited !== t.ai_suggested_reply) changes.ai_suggested_reply = edited;
    void patch(t, changes, `${t.ticket_number} resolved`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="flex gap-1 overflow-x-auto rounded-brand border border-stone bg-white p-1 [scrollbar-width:none]" role="tablist" aria-label="Ticket status">
          {(["open", ...TICKET_STATUSES] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold ${filter === f ? "bg-pine text-alabaster" : "text-ink-muted hover:text-ink"}`}
            >
              {f === "open" ? "All open" : f}
              <span className={`font-mono text-[11px] ${filter === f ? "text-alabaster/70" : "text-ink-subtle"}`}>{counts[f]}</span>
            </button>
          ))}
        </div>
        <select value={channel} onChange={(e) => setChannel(e.target.value as TicketChannel | "all")} className={`${inputCls} xl:w-44`} aria-label="Channel">
          <option value="all">All channels</option>
          {TICKET_CHANNELS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <Button variant="primary" className="xl:ml-auto" onClick={() => setCreating(true)}>
          <Plus className="size-4" aria-hidden /> New ticket
        </Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <Card className="overflow-hidden">
          {tickets.length === 0 ? (
            <EmptyState icon={Headset} title="Queue is clear" body="No tickets match this filter." />
          ) : (
            <ul className="max-h-[calc(100dvh-260px)] divide-y divide-stone/70 overflow-y-auto">
              {tickets.map((t) => {
                const Icon = CHANNEL_ICON[t.channel];
                const active = selected?.id === t.id;
                return (
                  <li key={t.id}>
                    <button type="button" onClick={() => setSelectedId(t.id)} className={`flex w-full gap-3 px-4 py-3.5 text-left transition-colors ${active ? "bg-pine-50" : "hover:bg-alabaster/60"}`} aria-current={active}>
                      <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${t.priority === "Critical" ? "bg-red-50 text-red-600" : "bg-alabaster text-ink-muted"}`} title={t.channel}>
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-ink-subtle">{t.ticket_number}</span>
                          <Pill tone={PRIORITY_TONE[t.priority]}>{t.priority}</Pill>
                          <span className="ml-auto">
                            <SlaTimer ticket={t} now={now} />
                          </span>
                        </span>
                        <span className="mt-1 block truncate text-sm font-semibold text-ink">{t.subject}</span>
                        <span className="mt-0.5 flex items-center gap-2 text-xs text-ink-muted">
                          {t.account_name} · {now ? relativeTime(t.created_at, now) : ""}
                          <Pill tone={TICKET_TONE[t.status]} className="ml-auto">
                            {t.status}
                          </Pill>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {selected && (
          <Card className="flex flex-col">
            <div className="border-b border-stone p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-ink-subtle">{selected.ticket_number}</span>
                <Pill tone={TICKET_TONE[selected.status]}>{selected.status}</Pill>
                <span className="ml-auto">
                  <SlaTimer ticket={selected} now={now} />
                </span>
              </div>
              <h2 className="mt-2 text-lg font-bold tracking-[-0.01em] text-ink">{selected.subject}</h2>
              <p className="mt-1 text-sm text-ink-muted">
                <button type="button" onClick={() => openAccount(selected.account_name)} className="font-semibold text-pine underline-offset-2 hover:underline">
                  {selected.account_name}
                </button>{" "}
                via {selected.channel} · {now ? relativeTime(selected.created_at, now) : ""}
                {phoneFor(selected.account_name) && (
                  <button type="button" onClick={() => dial(phoneFor(selected.account_name)!, { accountName: selected.account_name, topic: `ticket ${selected.ticket_number}` })} className="ml-2 inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[12px] font-semibold text-emerald-700 hover:bg-emerald-600 hover:text-white">
                    <PhoneCall className="size-3" aria-hidden /> Call customer
                  </button>
                )}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <label className="text-xs text-ink-muted">
                  Priority
                  <select
                    value={selected.priority}
                    onChange={(e) => patch(selected, { priority: e.target.value as TicketPriority }, `Priority set to ${e.target.value}`)}
                    className={`${inputCls} mt-1 h-9`}
                  >
                    {TICKET_PRIORITIES.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>
                <label className="text-xs text-ink-muted">
                  Status
                  <select
                    value={selected.status}
                    onChange={(e) => patch(selected, { status: e.target.value as TicketStatus }, `Status set to ${e.target.value}`)}
                    className={`${inputCls} mt-1 h-9`}
                  >
                    {TICKET_STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Sparkles className="size-4 text-amber-600" aria-hidden /> AI agent draft
                </p>
                <Button size="sm" variant="outline" className="border-amber-200 bg-amber-50 text-amber-700 hover:border-amber-400 hover:text-amber-800" loading={drafting === selected.id} onClick={() => draft(selected)}>
                  <Wand2 className="size-3.5" aria-hidden />
                  {selected.ai_suggested_reply ? "Regenerate" : "Generate AI Agent Draft"}
                </Button>
              </div>

              {drafting === selected.id ? (
                <div className="mt-4 space-y-2 rounded-xl border border-amber-200 bg-amber-50/50 p-4" aria-busy="true">
                  {[90, 100, 75, 95, 60].map((w, i) => (
                    <div key={i} className="h-3 animate-pulse rounded bg-amber-200/60" style={{ width: `${w}%` }} />
                  ))}
                </div>
              ) : selected.ai_suggested_reply ? (
                <textarea
                  value={edits[selected.id] ?? selected.ai_suggested_reply}
                  onChange={(e) => setEdits((x) => ({ ...x, [selected.id]: e.target.value }))}
                  rows={10}
                  className="mt-4 w-full flex-1 resize-y rounded-xl border border-amber-200 bg-amber-50/40 p-4 text-sm leading-relaxed text-ink outline-none focus:border-amber-400"
                  aria-label="AI drafted reply"
                />
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-stone p-6 text-center text-sm text-ink-muted">
                  Your Tier-1 Support Agent will draft a reply using this ticket and the account&apos;s deals and invoices.
                </p>
              )}

              <div className="mt-4 flex flex-wrap justify-end gap-2">
                {selected.status !== "In Progress" && selected.status !== "Resolved" && (
                  <Button variant="outline" onClick={() => patch(selected, { status: "In Progress" }, `${selected.ticket_number} assigned to you`)}>
                    Take ownership
                  </Button>
                )}
                {selected.status === "Resolved" ? (
                  <Button variant="outline" onClick={() => patch(selected, { status: "Open" }, `${selected.ticket_number} reopened`)}>
                    Reopen
                  </Button>
                ) : (
                  <Button variant="pine" onClick={() => resolve(selected)}>
                    <CircleCheck className="size-4" aria-hidden />
                    {selected.ai_suggested_reply ? "Send reply & resolve" : "Resolve"}
                  </Button>
                )}
              </div>
            </div>
          </Card>
        )}
      </div>

      {creating && <NewTicketDialog onClose={() => setCreating(false)} onCreated={(t) => setSelectedId(t.id)} />}
    </div>
  );
}

function NewTicketDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (t: Ticket) => void }) {
  const { data, run } = useWorkspace();
  const [saving, setSaving] = useState(false);
  const accounts = Array.from(new Set([...data.deals, ...data.tickets].map((r) => r.account_name))).sort();

  async function submit(form: FormData) {
    setSaving(true);
    const t = await run({
      action: () =>
        createTicket({
          account_name: String(form.get("account_name") ?? ""),
          subject: String(form.get("subject") ?? ""),
          channel: String(form.get("channel")) as TicketChannel,
          priority: String(form.get("priority")) as TicketPriority,
        }),
      success: (t) => `${t.ticket_number} added to the queue`,
    });
    setSaving(false);
    if (t) {
      onCreated(t);
      onClose();
    }
  }

  return (
    <Dialog title="New support ticket" description="Active automations (like AI drafting for Critical tickets) run as soon as it's created." onClose={onClose}>
      <form action={submit} className="grid gap-4">
        <div>
          <Label htmlFor="t-account">Account</Label>
          <input id="t-account" name="account_name" required minLength={2} list="t-accounts" className={inputCls} placeholder="Arclight Bank" />
          <datalist id="t-accounts">
            {accounts.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </div>
        <div>
          <Label htmlFor="t-subject">Subject</Label>
          <input id="t-subject" name="subject" required minLength={3} className={inputCls} placeholder="Users can't sign in after SSO change" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="t-channel">Channel</Label>
            <select id="t-channel" name="channel" className={inputCls}>
              {TICKET_CHANNELS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="t-priority">Priority</Label>
            <select id="t-priority" name="priority" defaultValue="Medium" className={inputCls}>
              {TICKET_PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={saving}>
            Create ticket
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
