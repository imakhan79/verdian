"use client";

import { Building2, Headset, KanbanSquare, Mail, Phone, ReceiptText, Sparkles } from "lucide-react";
import { useSoftphone } from "@/components/console/SoftphoneProvider";
import { formatDate, money, relativeTime } from "@/lib/workspace/format";
import { OPEN_STAGES } from "@/lib/workspace/types";
import { useShell } from "./shell-context";
import { AiBadge, Button, Drawer, Pill, type PillTone } from "./ui";
import { useNow, useWorkspace } from "./WorkspaceProvider";

export const STAGE_TONE: Record<string, PillTone> = {
  Discovery: "neutral",
  Proposal: "amber",
  Negotiation: "terracotta",
  "Closed Won": "mint",
  "Closed Lost": "red",
};
export const INVOICE_TONE: Record<string, PillTone> = { Draft: "neutral", Sent: "amber", Paid: "mint", Overdue: "red" };
export const TICKET_TONE: Record<string, PillTone> = { Open: "terracotta", "AI Triaged": "amber", "In Progress": "pine", Resolved: "mint" };
export const PRIORITY_TONE: Record<string, PillTone> = { Low: "neutral", Medium: "pine", High: "terracotta", Critical: "red" };

/** Salesforce Data 360-style unified view of one account across Sales, Service and Books. */
export function Customer360Drawer({ account, onClose }: { account: string; onClose: () => void }) {
  const { data } = useWorkspace();
  const { openCopilot } = useShell();
  const now = useNow(30_000);

  const deals = data.deals.filter((d) => d.account_name === account);
  const tickets = data.tickets.filter((t) => t.account_name === account);
  const invoices = data.invoices.filter((i) => i.account_name === account);

  const won = deals.filter((d) => d.stage === "Closed Won").reduce((s, d) => s + d.amount, 0);
  const pipeline = deals.filter((d) => (OPEN_STAGES as readonly string[]).includes(d.stage)).reduce((s, d) => s + d.amount, 0);
  const outstanding = invoices.filter((i) => i.status === "Sent" || i.status === "Overdue").reduce((s, i) => s + i.amount, 0);
  const openTickets = tickets.filter((t) => t.status !== "Resolved").length;
  const contacts = Array.from(new Set(deals.map((d) => d.contact_email).filter(Boolean))) as string[];
  const phones = Array.from(new Set(deals.map((d) => d.contact_phone).filter(Boolean))) as string[];
  const { dial } = useSoftphone();
  const atRisk = invoices.some((i) => i.status === "Overdue") || tickets.some((t) => t.status !== "Resolved" && (t.priority === "Critical" || t.priority === "High"));

  const timeline = [
    ...deals.map((d) => ({ id: d.id, at: d.created_at, kind: "Deal" as const, icon: KanbanSquare, title: d.title, meta: `${money(d.amount)} · owner ${d.owner_name}`, pill: <Pill tone={STAGE_TONE[d.stage]}>{d.stage}</Pill>, extra: d.stage !== "Closed Won" && d.stage !== "Closed Lost" ? <AiBadge>{d.ai_win_probability}% win</AiBadge> : null })),
    ...tickets.map((t) => ({ id: t.id, at: t.created_at, kind: "Ticket" as const, icon: Headset, title: t.subject, meta: `${t.ticket_number} · ${t.channel}`, pill: <Pill tone={TICKET_TONE[t.status]}>{t.status}</Pill>, extra: <Pill tone={PRIORITY_TONE[t.priority]}>{t.priority}</Pill> })),
    ...invoices.map((i) => ({ id: i.id, at: i.created_at, kind: "Invoice" as const, icon: ReceiptText, title: i.invoice_number, meta: `${money(i.amount)} · due ${formatDate(i.due_date)}`, pill: <Pill tone={INVOICE_TONE[i.status]}>{i.status}</Pill>, extra: null })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const KIND_TINT = { Deal: "bg-terracotta text-white", Ticket: "bg-emerald-500 text-white", Invoice: "bg-amber-600 text-white" };

  return (
    <Drawer
      onClose={onClose}
      width="max-w-2xl"
      title={
        <span className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-brand bg-pine text-alabaster">
            <Building2 className="size-4" aria-hidden />
          </span>
          {account}
        </span>
      }
      subtitle={
        <span className="flex flex-wrap items-center gap-2">
          Customer 360 · unified across Sales, Service & Books
          <Pill tone={atRisk ? "red" : "mint"}>{atRisk ? "At risk" : "Healthy"}</Pill>
        </span>
      }
    >
      <div className="grid grid-cols-2 gap-px border-b border-stone bg-stone sm:grid-cols-4">
        {[
          ["Lifetime revenue", money(won)],
          ["Open pipeline", money(pipeline)],
          ["Outstanding AR", money(outstanding)],
          ["Open tickets", String(openTickets)],
        ].map(([l, v]) => (
          <div key={l} className="bg-white p-4">
            <p className="text-[11px] text-ink-muted">{l}</p>
            <p className="mt-1 font-mono text-lg font-semibold text-ink">{v}</p>
          </div>
        ))}
      </div>

      <div className="space-y-6 p-6">
        {(contacts.length > 0 || phones.length > 0) && (
          <div>
            <p className="font-mono text-[10px] font-semibold tracking-[0.12em] text-ink-subtle uppercase">Contacts</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {phones.map((p) => (
                <li key={p}>
                  <button type="button" onClick={() => dial(p, { accountName: account, topic: "your account" })} className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-xs text-emerald-800 hover:border-emerald-500">
                    <Phone className="size-3" aria-hidden /> {p}
                  </button>
                </li>
              ))}
              {contacts.map((c) => (
                <li key={c}>
                  <a href={`mailto:${c}`} className="inline-flex items-center gap-1.5 rounded-full border border-stone px-2.5 py-1 text-xs text-ink hover:border-pine">
                    <Mail className="size-3" aria-hidden /> {c}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Button variant="outline" size="sm" className="border-amber-200 bg-amber-50 text-amber-700 hover:border-amber-400 hover:text-amber-800" onClick={() => openCopilot({ prompt: `Summarize ${account}` })}>
          <Sparkles className="size-3.5" aria-hidden /> Ask Co-Pilot for an account brief
        </Button>

        <div>
          <p className="font-mono text-[10px] font-semibold tracking-[0.12em] text-ink-subtle uppercase">Unified timeline · {timeline.length} records</p>
          <ol className="relative mt-4 space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-px before:bg-stone">
            {timeline.map((e) => (
              <li key={e.id} className="relative flex gap-4">
                <span className={`relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ${KIND_TINT[e.kind]}`}>
                  <e.icon className="size-3.5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1 rounded-xl border border-stone p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-semibold tracking-wide text-ink-subtle uppercase">{e.kind}</span>
                    {e.pill}
                    {e.extra}
                    <span className="ml-auto font-mono text-[11px] text-ink-subtle">{now ? relativeTime(e.at, now) : ""}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-ink">{e.title}</p>
                  <p className="font-mono text-xs text-ink-muted">{e.meta}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Drawer>
  );
}
