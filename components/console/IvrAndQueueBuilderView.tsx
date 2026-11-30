"use client";

import { useState } from "react";
import { ArrowDown, Bot, Hash, PhoneCall, Plus, Save, Trash2, Users } from "lucide-react";
import { createQueue, removeQueue, updateQueue } from "@/app/actions/contactCenter";
import { ROUTING_STRATEGIES, type CallQueue, type RoutingStrategy } from "@/lib/workspace/types";
import { Button, Card, Label, Toggle, inputCls } from "@/components/workspace/ui";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";

export function IvrAndQueueBuilderView() {
  const { data, run } = useWorkspace();
  const queues = [...data.queues].sort((a, b) => a.ivr_keypress.localeCompare(b.ivr_keypress));
  const [selectedId, setSelectedId] = useState<string | null>(queues[0]?.id ?? null);
  const selected = queues.find((q) => q.id === selectedId) ?? queues[0] ?? null;
  const usedKeys = new Set(queues.map((q) => q.ivr_keypress));
  const freeKeys = Array.from({ length: 9 }, (_, i) => `Press ${i + 1}`).filter((k) => !usedKeys.has(k));

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <Card className="overflow-hidden">
        <div className="border-b border-stone px-6 py-4">
          <h2 className="font-semibold text-ink">Visual call flow</h2>
          <p className="text-sm text-ink-muted">Every inbound call follows this tree. Click a queue to edit its routing.</p>
        </div>
        <div className="bg-grid overflow-x-auto bg-alabaster/60 px-6 py-8">
          <div className="mx-auto flex min-w-[560px] flex-col items-center">
            <FlowNode icon={PhoneCall} tone="dark" title="Incoming Toll-Free Number" sub="+1 (800) 555-0100 · WhatsApp · Web chat" />
            <Connector />
            <FlowNode icon={Bot} tone="amber" title="AI Voice Greeting & Intent Detection" sub="“Thanks for calling Veridian — how can I help?” · 12 languages" />
            <Connector />
            <div className="relative grid w-full gap-3" style={{ gridTemplateColumns: `repeat(${Math.max(queues.length, 1)}, minmax(0, 1fr))` }}>
              {queues.length > 1 && <span aria-hidden className="absolute -top-3 right-[calc(100%/var(--n)/2)] left-[calc(100%/var(--n)/2)] h-px bg-pine/40" style={{ ["--n" as string]: queues.length }} />}
              {queues.map((q) => (
                <div key={q.id} className="flex flex-col items-center">
                  <span aria-hidden className="h-3 w-px bg-pine/40" />
                  <button
                    type="button"
                    onClick={() => setSelectedId(q.id)}
                    aria-pressed={selected?.id === q.id}
                    className={`w-full rounded-2xl border-2 bg-white p-3 text-left transition-all ${selected?.id === q.id ? "border-terracotta shadow-md" : "border-stone hover:border-pine/40"}`}
                  >
                    <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-terracotta-hover">
                      <Hash className="size-3" aria-hidden /> {q.ivr_keypress}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-ink">{q.queue_name}</p>
                    <p className="text-[11px] text-ink-muted">{q.routing_strategy}</p>
                  </button>
                  <Connector short />
                  <div className="w-full rounded-xl border border-pine/20 bg-pine-50 p-2.5 text-center">
                    <p className="flex items-center justify-center gap-1 text-[11px] font-semibold text-pine">
                      <Users className="size-3" aria-hidden /> {q.active_agents} agents · {q.waiting_calls} waiting
                    </p>
                    <p className="font-mono text-[10.5px] text-pine/80">SLA {q.sla_target_seconds}s{q.callback_enabled ? " · auto-callback" : ""}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <div className="space-y-6">
        {selected && <QueueEditor key={selected.id} queue={selected} onRemoved={() => setSelectedId(null)} />}
        <NewRule freeKeys={freeKeys} onCreated={(q) => setSelectedId(q.id)} run={run} />
      </div>
    </div>
  );
}

function Connector({ short }: { short?: boolean }) {
  return (
    <div className="flex flex-col items-center" aria-hidden>
      <span className={`w-px bg-pine/40 ${short ? "h-3" : "h-5"}`} />
      <ArrowDown className="-mt-1 size-3.5 text-pine/60" />
    </div>
  );
}

function FlowNode({ icon: Icon, title, sub, tone }: { icon: React.ComponentType<{ className?: string }>; title: string; sub: string; tone: "dark" | "amber" }) {
  return (
    <div className={`flex w-full max-w-md items-center gap-3 rounded-2xl p-4 ${tone === "dark" ? "bg-obsidian text-alabaster" : "border-2 border-amber-300 bg-white"}`}>
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${tone === "dark" ? "bg-white/10" : "bg-amber-600 text-white"}`}>
        <Icon className="size-5" aria-hidden />
      </span>
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className={`block text-[11.5px] ${tone === "dark" ? "text-alabaster/60" : "text-ink-muted"}`}>{sub}</span>
      </span>
    </div>
  );
}

function QueueEditor({ queue, onRemoved }: { queue: CallQueue; onRemoved: () => void }) {
  const { run } = useWorkspace();
  const [sla, setSla] = useState(queue.sla_target_seconds);
  const [strategy, setStrategy] = useState<RoutingStrategy>(queue.routing_strategy);
  const [name, setName] = useState(queue.queue_name);
  const [saving, setSaving] = useState(false);
  const dirty = sla !== queue.sla_target_seconds || strategy !== queue.routing_strategy || name !== queue.queue_name;

  const save = async () => {
    setSaving(true);
    const next = { ...queue, sla_target_seconds: sla, routing_strategy: strategy, queue_name: name };
    await run({ optimistic: { queues: [next] }, rollback: { queues: [queue] }, action: () => updateQueue(queue.id, { sla_target_seconds: sla, routing_strategy: strategy, queue_name: name }), success: `${name} routing saved` });
    setSaving(false);
  };

  const toggleCallback = (v: boolean) =>
    run({ optimistic: { queues: [{ ...queue, callback_enabled: v }] }, rollback: { queues: [queue] }, action: () => updateQueue(queue.id, { callback_enabled: v }), success: `Auto-callback ${v ? "enabled" : "disabled"} for ${queue.queue_name}` });

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-ink">
          <span className="font-mono text-terracotta-hover">{queue.ivr_keypress}</span> · Queue settings
        </h2>
        <button
          type="button"
          onClick={async () => {
            const done = await run({ remove: { collection: "queues", id: queue.id }, rollback: { queues: [queue] }, action: () => removeQueue(queue.id), success: `${queue.queue_name} removed from the IVR` });
            if (done) onRemoved();
          }}
          className="inline-flex items-center gap-1 text-xs text-ink-subtle hover:text-red-600"
        >
          <Trash2 className="size-3.5" aria-hidden /> Remove
        </button>
      </div>
      <div className="mt-5 grid gap-4">
        <div>
          <Label htmlFor="q-name">Queue name</Label>
          <input id="q-name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
        </div>
        <div>
          <Label htmlFor="q-strategy">Routing strategy</Label>
          <select id="q-strategy" value={strategy} onChange={(e) => setStrategy(e.target.value as RoutingStrategy)} className={inputCls}>
            {ROUTING_STRATEGIES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <Label htmlFor="q-sla">SLA threshold (answer within)</Label>
            <span className="font-mono text-sm font-semibold text-pine">{sla}s</span>
          </div>
          <input id="q-sla" type="range" min={5} max={180} step={5} value={sla} onChange={(e) => setSla(Number(e.target.value))} className="w-full accent-[#0B3B2D]" />
        </div>
        <div className="flex items-center justify-between rounded-xl bg-alabaster p-3">
          <span>
            <span className="block text-sm font-semibold text-ink">Automatic callback</span>
            <span className="block text-xs text-ink-muted">Offer a callback instead of holding when the SLA is at risk</span>
          </span>
          <Toggle checked={queue.callback_enabled} onChange={toggleCallback} label="Automatic callback" />
        </div>
        <Button variant="primary" disabled={!dirty || name.trim().length < 2} loading={saving} onClick={save}>
          <Save className="size-4" aria-hidden /> Save routing
        </Button>
      </div>
    </Card>
  );
}

function NewRule({ freeKeys, onCreated, run }: { freeKeys: string[]; onCreated: (q: CallQueue) => void; run: ReturnType<typeof useWorkspace>["run"] }) {
  const [saving, setSaving] = useState(false);
  if (!freeKeys.length) return null;

  async function submit(form: FormData) {
    setSaving(true);
    const q = await run({
      action: () =>
        createQueue({
          queue_name: String(form.get("queue_name") ?? ""),
          ivr_keypress: String(form.get("ivr_keypress")),
          routing_strategy: String(form.get("routing_strategy")) as RoutingStrategy,
          sla_target_seconds: Number(form.get("sla_target_seconds") ?? 30),
          callback_enabled: form.get("callback_enabled") === "on",
        }),
      success: (q) => `${q.ivr_keypress} → ${q.queue_name} is live`,
    });
    setSaving(false);
    if (q) onCreated(q);
  }

  return (
    <Card className="p-6">
      <h2 className="flex items-center gap-2 font-semibold text-ink">
        <Plus className="size-4 text-terracotta" aria-hidden /> Add routing rule
      </h2>
      <form action={submit} className="mt-4 grid gap-3">
        <div className="grid grid-cols-[110px_1fr] gap-3">
          <select name="ivr_keypress" className={inputCls} aria-label="Keypress">
            {freeKeys.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <input name="queue_name" required minLength={2} placeholder="e.g. Renewals" className={inputCls} aria-label="Queue name" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <select name="routing_strategy" className={inputCls} aria-label="Routing strategy">
            {ROUTING_STRATEGIES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <input name="sla_target_seconds" type="number" min={5} max={3600} defaultValue={30} className={`${inputCls} font-mono`} aria-label="SLA seconds" />
        </div>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" name="callback_enabled" defaultChecked className="size-4 accent-[#0B3B2D]" /> Enable automatic callback
        </label>
        <Button type="submit" variant="pine" loading={saving}>
          Add to IVR
        </Button>
      </form>
    </Card>
  );
}
