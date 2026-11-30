"use client";

import { useMemo, useState } from "react";
import { ArrowRight, ChevronRight, Columns3, FileText, KanbanSquare, List, Phone, Plus, Search } from "lucide-react";
import { useSoftphone } from "@/components/console/SoftphoneProvider";
import { convertDealToInvoice, createDeal, updateDealStage } from "@/app/actions/workspace";
import { winProbability } from "@/lib/workspace/ai";
import { money, moneyCompact } from "@/lib/workspace/format";
import { DEAL_STAGES, type Deal, type DealStage } from "@/lib/workspace/types";
import { STAGE_TONE } from "./Customer360Drawer";
import { useShell } from "./shell-context";
import { AiBadge, Button, Card, Dialog, EmptyState, Label, Pill, inputCls } from "./ui";
import { useWorkspace } from "./WorkspaceProvider";

const COLUMN_ACCENT: Record<DealStage, string> = {
  Discovery: "bg-stone",
  Proposal: "bg-amber-500",
  Negotiation: "bg-terracotta",
  "Closed Won": "bg-emerald-500",
  "Closed Lost": "bg-red-400",
};

function nextStage(stage: DealStage): DealStage | null {
  const order: DealStage[] = ["Discovery", "Proposal", "Negotiation", "Closed Won"];
  const i = order.indexOf(stage);
  return i >= 0 && i < order.length - 1 ? order[i + 1] : null;
}

export function SalesPipelineView() {
  const { data, run } = useWorkspace();
  const [mode, setMode] = useState<"kanban" | "list">("kanban");
  const [query, setQuery] = useState("");
  const [owner, setOwner] = useState("all");
  const [creating, setCreating] = useState(false);
  const [dragOver, setDragOver] = useState<DealStage | null>(null);
  const [converting, setConverting] = useState<string | null>(null);
  // Deals whose stage change is still in flight (automations may be drafting their invoice).
  const [saving, setSaving] = useState<Set<string>>(new Set());

  const owners = useMemo(() => Array.from(new Set(data.deals.map((d) => d.owner_name))).sort(), [data.deals]);
  const invoiceByDeal = useMemo(() => new Map(data.invoices.filter((i) => i.deal_id).map((i) => [i.deal_id as string, i])), [data.invoices]);

  const deals = data.deals.filter((d) => {
    const q = query.trim().toLowerCase();
    return (owner === "all" || d.owner_name === owner) && (!q || `${d.title} ${d.account_name}`.toLowerCase().includes(q));
  });

  const move = (deal: Deal, stage: DealStage) => {
    if (deal.stage === stage || deal.id.startsWith("temp-")) return;
    const optimistic: Deal = { ...deal, stage, ai_win_probability: winProbability(stage, deal.amount, Boolean(deal.contact_email)) };
    setSaving((s) => new Set(s).add(deal.id));
    void run({
      optimistic: { deals: [optimistic] },
      rollback: { deals: [deal] },
      action: () => updateDealStage(deal.id, stage),
      success: `${deal.title} → ${stage}`,
    }).finally(() =>
      setSaving((s) => {
        const next = new Set(s);
        next.delete(deal.id);
        return next;
      }),
    );
  };

  const convert = async (deal: Deal) => {
    setConverting(deal.id);
    await run({ action: () => convertDealToInvoice(deal.id), success: (inv) => `${inv.invoice_number} created in Books as a draft` });
    setConverting(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter deals or accounts…" className={`${inputCls} pl-9`} aria-label="Filter deals" />
        </div>
        <select value={owner} onChange={(e) => setOwner(e.target.value)} className={`${inputCls} lg:w-48`} aria-label="Filter by owner">
          <option value="all">All owners</option>
          {owners.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <div className="flex items-center gap-2 lg:ml-auto">
          <div className="flex rounded-brand border border-stone bg-white p-1" role="tablist" aria-label="View mode">
            {(
              [
                ["kanban", Columns3, "Kanban"],
                ["list", List, "List"],
              ] as const
            ).map(([m, Icon, label]) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={`flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold ${mode === m ? "bg-pine text-alabaster" : "text-ink-muted hover:text-ink"}`}
              >
                <Icon className="size-4" aria-hidden /> {label}
              </button>
            ))}
          </div>
          <Button variant="primary" onClick={() => setCreating(true)}>
            <Plus className="size-4" aria-hidden /> New deal
          </Button>
        </div>
      </div>

      {data.deals.length === 0 ? (
        <Card>
          <EmptyState icon={KanbanSquare} title="No deals yet" body="Create your first opportunity to start forecasting." action={<Button variant="primary" onClick={() => setCreating(true)}>New deal</Button>} />
        </Card>
      ) : mode === "kanban" ? (
        <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="grid min-w-[1100px] grid-cols-5 gap-4">
            {DEAL_STAGES.map((stage) => {
              const col = deals.filter((d) => d.stage === stage);
              return (
                <section
                  key={stage}
                  aria-label={`${stage} column`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(stage);
                  }}
                  onDragLeave={() => setDragOver((s) => (s === stage ? null : s))}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(null);
                    const deal = data.deals.find((d) => d.id === e.dataTransfer.getData("text/deal-id"));
                    if (deal) move(deal, stage);
                  }}
                  className={`flex min-h-[420px] flex-col rounded-2xl border p-3 transition-colors ${dragOver === stage ? "border-pine bg-pine-50" : "border-stone bg-white/60"}`}
                >
                  <header className="flex items-center gap-2 px-1 pb-3">
                    <span className={`size-2 rounded-full ${COLUMN_ACCENT[stage]}`} />
                    <h3 className="text-sm font-bold text-ink">{stage}</h3>
                    <span className="font-mono text-[11px] text-ink-subtle">{col.length}</span>
                    <span className="ml-auto font-mono text-[11px] font-semibold text-ink-muted">{moneyCompact(col.reduce((s, d) => s + d.amount, 0))}</span>
                  </header>
                  <ul className="flex-1 space-y-2.5">
                    {col.map((deal) => (
                      <DealCard key={deal.id} deal={deal} invoiceNumber={invoiceByDeal.get(deal.id)?.invoice_number} onMove={move} onConvert={convert} converting={converting === deal.id} saving={saving.has(deal.id)} />
                    ))}
                    {col.length === 0 && <li className="rounded-xl border border-dashed border-stone p-4 text-center text-xs text-ink-subtle">Drop deals here</li>}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      ) : (
        <DealTable deals={deals} invoiceByDeal={invoiceByDeal} onMove={move} onConvert={convert} converting={converting} saving={saving} />
      )}

      {creating && <NewDealDialog onClose={() => setCreating(false)} />}
    </div>
  );
}

function DealCard({ deal, invoiceNumber, onMove, onConvert, converting, saving }: { deal: Deal; invoiceNumber?: string; onMove: (d: Deal, s: DealStage) => void; onConvert: (d: Deal) => void; converting: boolean; saving: boolean }) {
  const { openAccount } = useShell();
  const { dial } = useSoftphone();
  const next = nextStage(deal.stage);
  const pending = deal.id.startsWith("temp-");
  return (
    <li
      draggable={!pending}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/deal-id", deal.id);
        e.dataTransfer.effectAllowed = "move";
      }}
      className={`group cursor-grab rounded-xl border border-stone bg-white p-3.5 shadow-[0_1px_2px_rgba(15,20,19,0.04)] transition-shadow hover:shadow-md active:cursor-grabbing ${pending ? "opacity-60" : ""}`}
    >
      <p className="text-[13.5px] leading-snug font-semibold text-ink">{deal.title}</p>
      <button type="button" onClick={() => openAccount(deal.account_name)} className="mt-0.5 text-xs text-pine underline-offset-2 hover:underline">
        {deal.account_name}
      </button>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="font-mono text-sm font-semibold text-ink">{money(deal.amount)}</span>
        {deal.stage !== "Closed Won" && deal.stage !== "Closed Lost" && <AiBadge>{deal.ai_win_probability}%</AiBadge>}
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-stone/70 pt-2.5">
        <span className="flex min-w-0 items-center gap-1.5">
          {deal.contact_phone && (
            <button
              type="button"
              onClick={() => dial(deal.contact_phone!, { accountName: deal.account_name, topic: deal.title })}
              className="flex size-6 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
              aria-label={`Call ${deal.account_name} at ${deal.contact_phone}`}
              title={`Click to call ${deal.contact_phone}`}
            >
              <Phone className="size-3" />
            </button>
          )}
          <span className="truncate text-[11px] text-ink-subtle">{deal.owner_name}</span>
        </span>
        {deal.stage === "Closed Won" ? (
          saving ? (
            <span className="font-mono text-[11px] text-ink-subtle">Saving…</span>
          ) : invoiceNumber ? (
            <Pill tone="mint">
              <FileText className="size-3" aria-hidden /> <span className="font-mono">{invoiceNumber}</span>
            </Pill>
          ) : (
            <button type="button" disabled={converting} onClick={() => onConvert(deal)} className="inline-flex items-center gap-1 text-[12px] font-semibold text-terracotta hover:text-terracotta-hover disabled:opacity-60">
              {converting ? "Creating…" : "Convert to Invoice"} <ArrowRight className="size-3" aria-hidden />
            </button>
          )
        ) : next && !pending ? (
          <button type="button" onClick={() => onMove(deal, next)} className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-ink-muted opacity-100 hover:text-pine lg:opacity-0 lg:group-hover:opacity-100 lg:focus:opacity-100">
            {next} <ChevronRight className="size-3.5" aria-hidden />
          </button>
        ) : null}
      </div>
    </li>
  );
}

function DealTable({ deals, invoiceByDeal, onMove, onConvert, converting, saving }: { deals: Deal[]; invoiceByDeal: Map<string, { invoice_number: string }>; onMove: (d: Deal, s: DealStage) => void; onConvert: (d: Deal) => void; converting: string | null; saving: Set<string> }) {
  const { openAccount } = useShell();
  const { dial } = useSoftphone();
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead>
            <tr className="border-b border-stone bg-alabaster/70 text-left text-xs text-ink-muted">
              <th className="px-5 py-3 font-medium">Deal</th>
              <th className="px-3 py-3 font-medium">Account</th>
              <th className="px-3 py-3 text-right font-medium">Amount</th>
              <th className="px-3 py-3 font-medium">Stage</th>
              <th className="px-3 py-3 font-medium">AI win</th>
              <th className="px-3 py-3 font-medium">Owner</th>
              <th className="px-5 py-3 text-right font-medium">Finance</th>
            </tr>
          </thead>
          <tbody>
            {deals.map((d) => (
              <tr key={d.id} className="border-b border-stone/60 last:border-0 hover:bg-alabaster/40">
                <td className="px-5 py-3 font-semibold text-ink">
                  <span className="flex items-center gap-2">
                    {d.contact_phone && (
                      <button type="button" onClick={() => dial(d.contact_phone!, { accountName: d.account_name, topic: d.title })} className="flex size-6 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white" aria-label={`Call ${d.account_name}`} title={d.contact_phone}>
                        <Phone className="size-3" />
                      </button>
                    )}
                    {d.title}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <button type="button" onClick={() => openAccount(d.account_name)} className="text-pine underline-offset-2 hover:underline">
                    {d.account_name}
                  </button>
                </td>
                <td className="px-3 py-3 text-right font-mono">{money(d.amount)}</td>
                <td className="px-3 py-3">
                  <select
                    value={d.stage}
                    disabled={d.id.startsWith("temp-")}
                    onChange={(e) => onMove(d, e.target.value as DealStage)}
                    className="rounded-lg border border-stone bg-white px-2 py-1 text-xs font-semibold text-ink"
                    aria-label={`Stage for ${d.title}`}
                  >
                    {DEAL_STAGES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-3">{d.stage === "Closed Won" || d.stage === "Closed Lost" ? <Pill tone={STAGE_TONE[d.stage]}>{d.stage}</Pill> : <AiBadge>{d.ai_win_probability}%</AiBadge>}</td>
                <td className="px-3 py-3 text-ink-muted">{d.owner_name}</td>
                <td className="px-5 py-3 text-right">
                  {d.stage === "Closed Won" &&
                    (saving.has(d.id) ? (
                      <span className="font-mono text-xs text-ink-subtle">Saving…</span>
                    ) : invoiceByDeal.get(d.id) ? (
                      <span className="font-mono text-xs text-emerald-700">{invoiceByDeal.get(d.id)!.invoice_number}</span>
                    ) : (
                      <Button size="sm" variant="primary" loading={converting === d.id} onClick={() => onConvert(d)}>
                        Convert to Invoice →
                      </Button>
                    ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function NewDealDialog({ onClose }: { onClose: () => void }) {
  const { data, run, discard } = useWorkspace();
  const [saving, setSaving] = useState(false);
  const accounts = Array.from(new Set(data.deals.map((d) => d.account_name))).sort();

  async function submit(form: FormData) {
    const input = {
      title: String(form.get("title") ?? ""),
      account_name: String(form.get("account_name") ?? ""),
      contact_email: String(form.get("contact_email") ?? ""),
      contact_phone: String(form.get("contact_phone") ?? ""),
      amount: Number(form.get("amount") ?? 0),
      stage: String(form.get("stage")) as DealStage,
      owner_name: String(form.get("owner_name") ?? ""),
    };
    const tempId = `temp-${Date.now()}`;
    const temp: Deal = {
      id: tempId,
      user_id: "",
      created_at: new Date().toISOString(),
      title: input.title || "New deal",
      account_name: input.account_name || "—",
      contact_email: input.contact_email || null,
      contact_phone: input.contact_phone || null,
      amount: input.amount || 0,
      stage: input.stage,
      owner_name: input.owner_name || "You",
      ai_win_probability: winProbability(input.stage, input.amount || 0, Boolean(input.contact_email)),
    };
    setSaving(true);
    const created = await run({ optimistic: { deals: [temp] }, action: () => createDeal(input), success: (d) => `${d.title} added to ${d.stage}` });
    discard("deals", tempId);
    setSaving(false);
    if (created) onClose();
  }

  return (
    <Dialog title="New deal" description="AI win probability is calculated from stage, size and buyer contact." onClose={onClose}>
      <form action={submit} className="grid gap-4">
        <div>
          <Label htmlFor="deal-title">Deal title</Label>
          <input id="deal-title" name="title" required minLength={2} placeholder="Platform expansion — 250 seats" className={inputCls} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="deal-account">Account</Label>
            <input id="deal-account" name="account_name" required minLength={2} list="deal-accounts" placeholder="Corvane Systems" className={inputCls} />
            <datalist id="deal-accounts">
              {accounts.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </div>
          <div>
            <Label htmlFor="deal-contact">Buyer email (optional)</Label>
            <input id="deal-contact" name="contact_email" type="email" placeholder="buyer@company.com" className={inputCls} />
          </div>
          <div>
            <Label htmlFor="deal-amount">Amount (USD)</Label>
            <input id="deal-amount" name="amount" type="number" min={0} step={1000} required defaultValue={120000} className={`${inputCls} font-mono`} />
          </div>
          <div>
            <Label htmlFor="deal-stage">Stage</Label>
            <select id="deal-stage" name="stage" defaultValue="Discovery" className={inputCls}>
              {DEAL_STAGES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <Label htmlFor="deal-owner">Owner</Label>
          <input id="deal-owner" name="owner_name" placeholder="You" className={inputCls} />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={saving}>
            Create deal
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
