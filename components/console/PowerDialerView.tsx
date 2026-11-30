"use client";

import { useMemo, useState } from "react";
import { Pause, Phone, PhoneForwarded, Play, Plus, Save, SkipForward, Voicemail } from "lucide-react";
import { createCampaign, updateCampaign } from "@/app/actions/contactCenter";
import { DIALER_MODES, type Campaign, type DialerMode } from "@/lib/workspace/types";
import { Button, Card, Dialog, EmptyState, Label, Pill, inputCls } from "@/components/workspace/ui";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { useSoftphone } from "./SoftphoneProvider";

const STATUS_TONE = { Running: "mint", Paused: "amber", Completed: "neutral" } as const;

const MODE_HINT: Record<DialerMode, string> = {
  "Power Dialer": "Dials the next lead the moment you finish wrap-up",
  Predictive: "Dials ahead of agent availability using pacing models",
  Preview: "Shows the lead's context first, then you click to dial",
};

export function PowerDialerView() {
  const { data, run } = useWorkspace();
  const sp = useSoftphone();
  const [creating, setCreating] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [leadIdx, setLeadIdx] = useState(0);

  const leads = useMemo(() => {
    const seen = new Set<string>();
    return data.deals
      .filter((d) => d.contact_phone && d.stage !== "Closed Lost" && !seen.has(d.account_name) && seen.add(d.account_name))
      .map((d) => ({ id: d.id, name: d.account_name, phone: d.contact_phone!, topic: d.title, stage: d.stage }));
  }, [data.deals]);

  const session = data.campaigns.find((c) => c.id === sessionId) ?? null;
  const lead = leads.length ? leads[leadIdx % leads.length] : null;

  const setStatus = (c: Campaign, status: Campaign["status"]) =>
    run({ optimistic: { campaigns: [{ ...c, status }] }, rollback: { campaigns: [c] }, action: () => updateCampaign(c.id, { status }), success: `${c.campaign_name} ${status.toLowerCase()}` });

  const setMode = (c: Campaign, dialer_mode: DialerMode) =>
    run({ optimistic: { campaigns: [{ ...c, dialer_mode }] }, rollback: { campaigns: [c] }, action: () => updateCampaign(c.id, { dialer_mode }), success: `${c.campaign_name} switched to ${dialer_mode}` });

  const launch = (c: Campaign) => {
    setSessionId(c.id);
    setLeadIdx(0);
    if (c.status !== "Running") void setStatus(c, "Running");
  };

  const dialLead = () => {
    if (!session || !lead) return;
    // Roughly a third of outbound attempts reach voicemail, so the voicemail-drop path is exercised too.
    sp.dial(lead.phone, { accountName: lead.name, topic: `${session.campaign_name} · ${lead.topic}`, campaignId: session.id, voicemail: Math.random() < 0.33 });
    setLeadIdx((i) => i + 1);
  };

  return (
    <div className="space-y-6">
      {session && (
        <section className="relative overflow-clip rounded-2xl bg-obsidian p-5 text-alabaster sm:p-6" aria-label="Dialing session">
          <div aria-hidden className="bg-grid absolute inset-0 opacity-[0.1] invert" />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-terracotta uppercase">Dialing session · {session.dialer_mode}</p>
              <p className="mt-1 font-display text-xl font-bold">{session.campaign_name}</p>
              <p className="text-sm text-alabaster/60">{MODE_HINT[session.dialer_mode]}</p>
            </div>
            <Button size="sm" variant="ghost" className="text-alabaster/70 hover:bg-white/10 hover:text-alabaster" onClick={() => setSessionId(null)}>
              End session
            </Button>
          </div>
          {lead && (
            <div className="relative mt-5 grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
              <div className="rounded-xl border border-white/10 bg-white/[0.06] p-4">
                <p className="text-[11px] text-alabaster/55">Next lead · {(leadIdx % leads.length) + 1} of {leads.length}</p>
                <p className="mt-1 font-semibold">{lead.name}</p>
                <p className="font-mono text-sm text-alabaster/75">{lead.phone}</p>
                <p className="mt-1 text-xs text-alabaster/55">{lead.topic} · {lead.stage}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" className="border border-white/15 text-alabaster hover:bg-white/10" onClick={() => setLeadIdx((i) => i + 1)}>
                  <SkipForward className="size-4" aria-hidden /> Skip
                </Button>
                <button type="button" disabled={sp.phase !== "idle"} onClick={dialLead} className="inline-flex h-10 items-center gap-2 rounded-brand bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
                  <Phone className="size-4" aria-hidden /> {sp.phase === "idle" ? "Dial now" : "On a call…"}
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-muted">{data.campaigns.length} campaigns · {data.campaigns.filter((c) => c.status === "Running").length} running</p>
        <Button variant="primary" onClick={() => setCreating(true)}>
          <Plus className="size-4" aria-hidden /> New campaign
        </Button>
      </div>

      {data.campaigns.length === 0 ? (
        <Card>
          <EmptyState icon={PhoneForwarded} title="No campaigns yet" body="Create an outbound campaign to start dialing." />
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">
          {data.campaigns.map((c) => (
            <CampaignCard key={c.id} campaign={c} active={session?.id === c.id} onLaunch={() => launch(c)} onStatus={(s) => setStatus(c, s)} onMode={(m) => setMode(c, m)} />
          ))}
        </div>
      )}

      {creating && <NewCampaignDialog onClose={() => setCreating(false)} />}
    </div>
  );
}

function CampaignCard({ campaign: c, active, onLaunch, onStatus, onMode }: { campaign: Campaign; active: boolean; onLaunch: () => void; onStatus: (s: Campaign["status"]) => void; onMode: (m: DialerMode) => void }) {
  const { run } = useWorkspace();
  const [template, setTemplate] = useState(c.voicemail_drop_template);
  const [saving, setSaving] = useState(false);
  const connectRate = c.total_leads ? Math.round((c.connected_count / c.total_leads) * 100) : 0;
  const attempted = Math.min(c.total_leads, c.connected_count + c.voicemails_dropped);
  const progress = c.total_leads ? Math.round((attempted / c.total_leads) * 100) : 0;

  const saveTemplate = async () => {
    setSaving(true);
    await run({ optimistic: { campaigns: [{ ...c, voicemail_drop_template: template }] }, rollback: { campaigns: [c] }, action: () => updateCampaign(c.id, { voicemail_drop_template: template }), success: "Voicemail drop script saved" });
    setSaving(false);
  };

  return (
    <Card className={`flex flex-col p-6 ${active ? "ring-2 ring-terracotta" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-ink">{c.campaign_name}</h3>
          <Pill tone={STATUS_TONE[c.status]} className="mt-1">{c.status}</Pill>
        </div>
        <select value={c.dialer_mode} onChange={(e) => onMode(e.target.value as DialerMode)} disabled={c.status === "Completed"} className="rounded-lg border border-stone bg-white px-2 py-1 text-xs font-semibold" aria-label="Dialer mode">
          {DIALER_MODES.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </div>
      <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
        {[
          ["Leads", c.total_leads.toLocaleString("en-US")],
          ["Connected", `${connectRate}%`],
          ["Voicemails", c.voicemails_dropped.toLocaleString("en-US")],
        ].map(([l, v]) => (
          <div key={l} className="rounded-lg bg-alabaster py-2">
            <dd className="font-mono text-lg font-semibold text-ink">{v}</dd>
            <dt className="text-[10.5px] text-ink-muted">{l}</dt>
          </div>
        ))}
      </dl>
      <div className="mt-4">
        <div className="flex justify-between text-[11px] text-ink-muted">
          <span>List progress</span>
          <span className="font-mono">{attempted}/{c.total_leads}</span>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-alabaster">
          <div className="h-full rounded-full bg-terracotta transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="mt-4 flex-1">
        <label htmlFor={`vm-${c.id}`} className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
          <Voicemail className="size-3.5 text-terracotta" aria-hidden /> Voicemail drop script
        </label>
        <textarea id={`vm-${c.id}`} value={template} onChange={(e) => setTemplate(e.target.value)} rows={3} className="mt-1.5 w-full rounded-lg border border-stone p-2.5 text-[12px] leading-relaxed outline-none focus:border-pine" />
        <p className="font-mono text-[10px] text-ink-subtle">{"{first_name} {agent} {callback_number} {invoice_number}"}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {template !== c.voicemail_drop_template && (
          <Button size="sm" variant="outline" loading={saving} onClick={saveTemplate} disabled={template.trim().length < 10}>
            <Save className="size-3.5" aria-hidden /> Save script
          </Button>
        )}
        {c.status === "Running" && (
          <Button size="sm" variant="ghost" onClick={() => onStatus("Paused")}>
            <Pause className="size-3.5" aria-hidden /> Pause
          </Button>
        )}
        {c.status !== "Completed" && (
          <Button size="sm" variant="pine" className="ml-auto" onClick={onLaunch}>
            <Play className="size-3.5" aria-hidden /> {active ? "Session active" : "Launch dialing session"}
          </Button>
        )}
      </div>
    </Card>
  );
}

function NewCampaignDialog({ onClose }: { onClose: () => void }) {
  const { run } = useWorkspace();
  const [saving, setSaving] = useState(false);
  async function submit(form: FormData) {
    setSaving(true);
    const c = await run({
      action: () =>
        createCampaign({
          campaign_name: String(form.get("campaign_name") ?? ""),
          dialer_mode: String(form.get("dialer_mode")) as DialerMode,
          total_leads: Number(form.get("total_leads") ?? 0),
          voicemail_drop_template: String(form.get("voicemail_drop_template") ?? ""),
        }),
      success: (c) => `${c.campaign_name} created — launch it when you're ready`,
    });
    setSaving(false);
    if (c) onClose();
  }
  return (
    <Dialog title="New dialer campaign" onClose={onClose}>
      <form action={submit} className="grid gap-4">
        <div>
          <Label htmlFor="c-name">Campaign name</Label>
          <input id="c-name" name="campaign_name" required minLength={2} placeholder="Q1 Expansion Calls" className={inputCls} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="c-mode">Dialer mode</Label>
            <select id="c-mode" name="dialer_mode" className={inputCls}>
              {DIALER_MODES.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="c-leads">Leads</Label>
            <input id="c-leads" name="total_leads" type="number" min={1} defaultValue={100} className={`${inputCls} font-mono`} />
          </div>
        </div>
        <div>
          <Label htmlFor="c-vm">Voicemail drop script</Label>
          <textarea id="c-vm" name="voicemail_drop_template" required minLength={10} rows={3} defaultValue="Hi {first_name}, it's {agent} from Veridian. I'd love to share how teams like yours cut handle time with AI voice agents — call me at {callback_number}." className="w-full rounded-brand border border-stone p-3 text-sm outline-none focus:border-pine" />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={saving}>
            Create campaign
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
