"use client";

import { useState } from "react";
import { CircleCheck, Clock3, FileWarning, Plus, ReceiptText, Send, Undo2 } from "lucide-react";
import { createInvoice, updateInvoiceStatus } from "@/app/actions/workspace";
import { addDaysIso, formatDate, money, todayIso } from "@/lib/workspace/format";
import { INVOICE_STATUSES, type Invoice, type InvoiceStatus } from "@/lib/workspace/types";
import { INVOICE_TONE } from "./Customer360Drawer";
import { useShell } from "./shell-context";
import { Button, Card, Dialog, EmptyState, Label, Pill, inputCls } from "./ui";
import { useWorkspace } from "./WorkspaceProvider";

export function FinanceBooksView() {
  const { data, run } = useWorkspace();
  const { openAccount } = useShell();
  const [filter, setFilter] = useState<InvoiceStatus | "all">("all");
  const [creating, setCreating] = useState(false);

  const sum = (rows: Invoice[]) => rows.reduce((s, i) => s + i.amount, 0);
  const collected = sum(data.invoices.filter((i) => i.status === "Paid"));
  const outstanding = sum(data.invoices.filter((i) => i.status === "Sent" || i.status === "Overdue"));
  const overdue = sum(data.invoices.filter((i) => i.status === "Overdue"));
  const drafts = sum(data.invoices.filter((i) => i.status === "Draft"));
  const billed = collected + outstanding;
  const collectedPct = billed ? Math.round((collected / billed) * 100) : 0;

  const rows = data.invoices.filter((i) => filter === "all" || i.status === filter);
  const dealTitle = (id: string | null) => (id ? data.deals.find((d) => d.id === id)?.title : undefined);

  const setStatus = (inv: Invoice, status: InvoiceStatus) =>
    run({
      optimistic: { invoices: [{ ...inv, status }] },
      rollback: { invoices: [inv] },
      action: () => updateInvoiceStatus(inv.id, status),
      success: `${inv.invoice_number} → ${status}`,
    });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Collected", value: collected, icon: CircleCheck, tone: "text-emerald-600" },
          { label: "Outstanding", value: outstanding, icon: Clock3, tone: "text-amber-600" },
          { label: "Overdue", value: overdue, icon: FileWarning, tone: "text-red-600" },
          { label: "In draft", value: drafts, icon: ReceiptText, tone: "text-ink-muted" },
        ].map((k) => (
          <Card key={k.label} className="p-5">
            <div className="flex items-center justify-between text-[12.5px] text-ink-muted">
              {k.label}
              <k.icon className={`size-4 ${k.tone}`} aria-hidden />
            </div>
            <p className="mt-3 font-mono text-2xl font-semibold text-ink">{money(k.value)}</p>
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
          <span className="font-semibold text-ink">Collected vs outstanding</span>
          <span className="font-mono text-xs text-ink-muted">
            {collectedPct}% of {money(billed)} billed has been collected
          </span>
        </div>
        <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-alabaster" role="img" aria-label={`${collectedPct}% collected`}>
          <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${collectedPct}%` }} />
          <div className="h-full bg-red-400 transition-all duration-500" style={{ width: `${billed ? (overdue / billed) * 100 : 0}%` }} />
          <div className="h-full bg-amber-400 transition-all duration-500" style={{ width: `${billed ? ((outstanding - overdue) / billed) * 100 : 0}%` }} />
        </div>
        <div className="mt-2 flex gap-4 text-xs text-ink-muted">
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-emerald-500" /> Paid</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-red-400" /> Overdue</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-amber-400" /> Sent, not yet due</span>
        </div>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-1 overflow-x-auto rounded-brand border border-stone bg-white p-1 [scrollbar-width:none]" role="tablist" aria-label="Invoice status">
          {(["all", ...INVOICE_STATUSES] as const).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold ${filter === f ? "bg-pine text-alabaster" : "text-ink-muted hover:text-ink"}`}
            >
              {f === "all" ? "All" : f}
              <span className={`font-mono text-[11px] ${filter === f ? "text-alabaster/70" : "text-ink-subtle"}`}>
                {f === "all" ? data.invoices.length : data.invoices.filter((i) => i.status === f).length}
              </span>
            </button>
          ))}
        </div>
        <Button variant="primary" className="sm:ml-auto" onClick={() => setCreating(true)}>
          <Plus className="size-4" aria-hidden /> New invoice
        </Button>
      </div>

      <Card className="overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState icon={ReceiptText} title="No invoices here" body="Create one, or convert a Closed Won deal from the Sales pipeline." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-stone bg-alabaster/70 text-left text-xs text-ink-muted">
                  <th className="px-5 py-3 font-medium">Invoice</th>
                  <th className="px-3 py-3 font-medium">Account</th>
                  <th className="px-3 py-3 text-right font-medium">Amount</th>
                  <th className="px-3 py-3 font-medium">Due</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((inv) => (
                  <tr key={inv.id} className="border-b border-stone/60 last:border-0 hover:bg-alabaster/40">
                    <td className="px-5 py-3">
                      <span className="font-mono font-semibold text-ink">{inv.invoice_number}</span>
                      {dealTitle(inv.deal_id) && <span className="block max-w-[220px] truncate text-xs text-ink-subtle">from {dealTitle(inv.deal_id)}</span>}
                    </td>
                    <td className="px-3 py-3">
                      <button type="button" onClick={() => openAccount(inv.account_name)} className="text-pine underline-offset-2 hover:underline">
                        {inv.account_name}
                      </button>
                    </td>
                    <td className="px-3 py-3 text-right font-mono">{money(inv.amount)}</td>
                    <td className="px-3 py-3 font-mono text-xs text-ink-muted">{formatDate(inv.due_date)}</td>
                    <td className="px-3 py-3">
                      <Pill tone={INVOICE_TONE[inv.status]}>{inv.status}</Pill>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1.5">
                        {inv.status === "Draft" && (
                          <Button size="sm" variant="pine" onClick={() => setStatus(inv, "Sent")}>
                            <Send className="size-3.5" aria-hidden /> Send
                          </Button>
                        )}
                        {(inv.status === "Sent" || inv.status === "Overdue") && (
                          <Button size="sm" variant="outline" className="border-emerald-200 text-emerald-700 hover:border-emerald-500 hover:text-emerald-800" onClick={() => setStatus(inv, "Paid")}>
                            <CircleCheck className="size-3.5" aria-hidden /> Mark paid
                          </Button>
                        )}
                        {inv.status === "Sent" && inv.due_date < todayIso() && (
                          <Button size="sm" variant="danger" onClick={() => setStatus(inv, "Overdue")}>
                            Mark overdue
                          </Button>
                        )}
                        {inv.status === "Paid" && (
                          <Button size="sm" variant="ghost" onClick={() => setStatus(inv, "Sent")}>
                            <Undo2 className="size-3.5" aria-hidden /> Undo
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {creating && <NewInvoiceDialog onClose={() => setCreating(false)} />}
    </div>
  );
}

function NewInvoiceDialog({ onClose }: { onClose: () => void }) {
  const { data, run } = useWorkspace();
  const [saving, setSaving] = useState(false);
  const [dealId, setDealId] = useState("");
  // Deals that already have an invoice are left out so they cannot be billed twice.
  const invoicedDeals = new Set(data.invoices.map((i) => i.deal_id).filter(Boolean));
  const wonDeals = data.deals.filter((d) => d.stage === "Closed Won" && !invoicedDeals.has(d.id));
  const deal = wonDeals.find((d) => d.id === dealId);
  const accounts = Array.from(new Set([...data.deals, ...data.invoices].map((r) => r.account_name))).sort();

  async function submit(form: FormData) {
    setSaving(true);
    const inv = await run({
      action: () =>
        createInvoice({
          account_name: String(form.get("account_name") ?? ""),
          amount: Number(form.get("amount") ?? 0),
          due_date: String(form.get("due_date") ?? ""),
          status: form.get("send_now") === "on" ? "Sent" : "Draft",
          deal_id: dealId || null,
        }),
      success: (i) => `${i.invoice_number} ${i.status === "Sent" ? "sent" : "saved as draft"}`,
    });
    setSaving(false);
    if (inv) onClose();
  }

  return (
    <Dialog title="New invoice" onClose={onClose}>
      <form action={submit} className="grid gap-4" key={dealId}>
        <div>
          <Label htmlFor="inv-deal">Link to a won deal (optional)</Label>
          <select id="inv-deal" value={dealId} onChange={(e) => setDealId(e.target.value)} className={inputCls}>
            <option value="">No linked deal</option>
            {wonDeals.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title} — {d.account_name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="inv-account">Account</Label>
          <input id="inv-account" name="account_name" required minLength={2} list="inv-accounts" defaultValue={deal?.account_name} className={inputCls} />
          <datalist id="inv-accounts">
            {accounts.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="inv-amount">Amount (USD)</Label>
            <input id="inv-amount" name="amount" type="number" min={1} step="0.01" required defaultValue={deal?.amount ?? 25000} className={`${inputCls} font-mono`} />
          </div>
          <div>
            <Label htmlFor="inv-due">Due date</Label>
            <input id="inv-due" name="due_date" type="date" required defaultValue={addDaysIso(30)} className={`${inputCls} font-mono`} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" name="send_now" className="size-4 accent-[#0B3B2D]" /> Send to the customer now
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={saving}>
            Create invoice
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
