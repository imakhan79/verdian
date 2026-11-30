"use client";

import { useState } from "react";
import { ArrowDown, ArrowRight, Play, Plus, Trash2, Workflow, Zap } from "lucide-react";
import { createAutomation, removeAutomation, toggleAutomation } from "@/app/actions/workspace";
import { ACTIONS, TRIGGERS, TRIGGER_KEYS, actionLabel, actionsFor, triggerLabel, type ActionKey, type TriggerKey } from "@/lib/workspace/catalog";
import type { Automation } from "@/lib/workspace/types";
import { Button, Card, EmptyState, Pill, Toggle, inputCls } from "./ui";
import { useWorkspace } from "./WorkspaceProvider";

const TEMPLATES: { name: string; trigger: TriggerKey; action: ActionKey }[] = [
  { name: "Won deals become draft invoices", trigger: "deal.closed_won", action: "invoice.create_draft" },
  { name: "Announce wins in the Deal Room", trigger: "deal.closed_won", action: "dealroom.notify" },
  { name: "SDR agent works every new deal", trigger: "deal.created", action: "sales.assign_sdr" },
  { name: "Escalate every new ticket", trigger: "ticket.created", action: "ticket.escalate" },
];

export function WorkflowFlowBuilder() {
  const { data, run } = useWorkspace();
  const [trigger, setTrigger] = useState<TriggerKey>("deal.closed_won");
  const [action, setAction] = useState<ActionKey>("invoice.create_draft");
  const [name, setName] = useState("Closed Won → Draft invoice & notify");
  const [saving, setSaving] = useState(false);

  const compatible = actionsFor(trigger);
  const chooseTrigger = (t: TriggerKey) => {
    setTrigger(t);
    const options = actionsFor(t);
    if (!options.includes(action)) setAction(options[0]);
  };

  const publish = async () => {
    setSaving(true);
    await run({ action: () => createAutomation({ name, trigger_event: trigger, action_task: action }), success: (a) => `"${a.name}" is live` });
    setSaving(false);
  };

  const toggle = (a: Automation, next: boolean) =>
    run({ optimistic: { automations: [{ ...a, is_active: next }] }, rollback: { automations: [a] }, action: () => toggleAutomation(a.id, next), success: `${a.name} ${next ? "activated" : "paused"}` });

  const remove = (a: Automation) =>
    run({ remove: { collection: "automations", id: a.id }, rollback: { automations: [a] }, action: () => removeAutomation(a.id), success: `${a.name} removed` });

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <Card className="overflow-hidden">
        <div className="border-b border-stone px-6 py-4">
          <h2 className="font-semibold text-ink">Visual rule builder</h2>
          <p className="text-sm text-ink-muted">Connect an event in one app to an action in another. Rules run instantly on every matching change.</p>
        </div>

        <div className="bg-grid relative space-y-0 bg-alabaster/60 px-6 py-8">
          <div className="mx-auto max-w-md">
            <div className="rounded-2xl border-2 border-pine bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-pine text-alabaster">
                  <Zap className="size-3.5" aria-hidden />
                </span>
                <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-pine uppercase">Trigger · {TRIGGERS[trigger].app}</span>
              </div>
              <select value={trigger} onChange={(e) => chooseTrigger(e.target.value as TriggerKey)} className={`${inputCls} mt-3`} aria-label="Trigger">
                {TRIGGER_KEYS.map((t) => (
                  <option key={t} value={t}>
                    {TRIGGERS[t].label}
                  </option>
                ))}
              </select>
              <p className="mt-2 font-mono text-[11px] text-ink-subtle">event: {trigger}</p>
            </div>

            <div className="flex justify-center py-2" aria-hidden>
              <div className="flex flex-col items-center">
                <span className="h-5 w-px bg-pine/40" />
                <ArrowDown className="size-4 text-pine" />
              </div>
            </div>

            <div className="rounded-2xl border-2 border-terracotta bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-terracotta text-white">
                  <Play className="size-3.5" aria-hidden />
                </span>
                <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-terracotta-hover uppercase">Action · {ACTIONS[action].app}</span>
              </div>
              <select value={action} onChange={(e) => setAction(e.target.value as ActionKey)} className={`${inputCls} mt-3`} aria-label="Action">
                {compatible.map((a) => (
                  <option key={a} value={a}>
                    {ACTIONS[a].label}
                  </option>
                ))}
              </select>
              <p className="mt-2 font-mono text-[11px] text-ink-subtle">task: {action}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4 border-t border-stone p-6">
          <div className="rounded-xl bg-obsidian p-4 font-mono text-[12px] leading-relaxed text-alabaster/85">
            <span className="text-emerald-400">WHEN</span> {triggerLabel(trigger).replace(/^When /, "")}
            <br />
            <span className="text-terracotta">THEN</span> {actionLabel(action)}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name this automation" className={inputCls} aria-label="Automation name" />
            <Button variant="primary" loading={saving} disabled={name.trim().length < 2} onClick={publish}>
              <Plus className="size-4" aria-hidden /> Publish
            </Button>
          </div>
          <div>
            <p className="font-mono text-[10px] font-semibold tracking-[0.12em] text-ink-subtle uppercase">Templates</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => {
                    setTrigger(t.trigger);
                    setAction(t.action);
                    setName(t.name);
                  }}
                  className="rounded-full border border-stone bg-white px-3 py-1 text-xs font-medium text-ink-muted hover:border-pine hover:text-pine"
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-stone px-6 py-4">
          <h2 className="font-semibold text-ink">Automations</h2>
          <span className="font-mono text-xs text-ink-muted">
            {data.automations.filter((a) => a.is_active).length} active · {data.automations.reduce((s, a) => s + a.runs_count, 0)} runs
          </span>
        </div>
        {data.automations.length === 0 ? (
          <EmptyState icon={Workflow} title="No automations yet" body="Publish your first rule from the builder." />
        ) : (
          <ul className="divide-y divide-stone/70">
            {data.automations.map((a) => (
              <li key={a.id} className="p-5">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink">{a.name}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                      <Pill tone="pine">{triggerLabel(a.trigger_event)}</Pill>
                      <ArrowRight className="size-3 text-ink-subtle" aria-hidden />
                      <Pill tone="terracotta">{actionLabel(a.action_task)}</Pill>
                    </div>
                  </div>
                  <Toggle checked={a.is_active} onChange={(v) => toggle(a, v)} label={`${a.is_active ? "Pause" : "Activate"} ${a.name}`} />
                </div>
                <div className="mt-3 flex items-center gap-3 font-mono text-[11px] text-ink-muted">
                  <span className={a.is_active ? "text-emerald-600" : ""}>{a.is_active ? "● Active" : "○ Paused"}</span>
                  <span>{a.runs_count.toLocaleString("en-US")} runs</span>
                  <button type="button" onClick={() => remove(a)} className="ml-auto inline-flex items-center gap-1 text-ink-subtle hover:text-red-600" aria-label={`Remove ${a.name}`}>
                    <Trash2 className="size-3.5" /> Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
