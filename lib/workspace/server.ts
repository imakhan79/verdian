import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { draftReply } from "./ai";
import { ACTIONS, isActionKey, type TriggerKey } from "./catalog";
import { addDaysIso } from "./format";
import type { ActivityEvent, ActivityModule, Agent, AgentRole, Deal, Invoice, Patch, Ticket, WorkspaceData } from "./types";

export type Supa = SupabaseClient<Database>;

/** Loads the signed-in user's whole workspace (RLS scopes every query to their rows). */
export async function loadWorkspace(supabase: Supa): Promise<WorkspaceData> {
  const [deals, tickets, invoices, automations, agents, activity] = await Promise.all([
    supabase.from("deals").select("*").order("created_at", { ascending: false }),
    supabase.from("tickets").select("*").order("created_at", { ascending: false }),
    supabase.from("invoices").select("*").order("created_at", { ascending: false }),
    supabase.from("workflow_automations").select("*").order("created_at", { ascending: true }),
    supabase.from("ai_agents").select("*").order("created_at", { ascending: true }),
    supabase.from("activity_events").select("*").order("created_at", { ascending: false }).limit(60),
  ]);
  const failed = [deals, tickets, invoices, automations, agents, activity].find((r) => r.error);
  if (failed?.error) throw new Error(`Failed to load workspace: ${failed.error.message}`);
  return {
    deals: (deals.data ?? []) as Deal[],
    tickets: (tickets.data ?? []) as Ticket[],
    invoices: (invoices.data ?? []) as Invoice[],
    automations: automations.data ?? [],
    agents: (agents.data ?? []) as Agent[],
    activity: (activity.data ?? []) as ActivityEvent[],
  };
}

export function mergePatches(...patches: Patch[]): Patch {
  const out: Patch = {};
  for (const p of patches) {
    for (const key of Object.keys(p) as (keyof Patch)[]) {
      const rows = p[key] as unknown[] | undefined;
      if (!rows?.length) continue;
      (out[key] as unknown[]) = [...((out[key] as unknown[]) ?? []), ...rows];
    }
  }
  return out;
}

export async function logActivity(supabase: Supa, module: ActivityModule, summary: string): Promise<Patch> {
  const { data } = await supabase.from("activity_events").insert({ module, summary: summary.slice(0, 280) }).select().single();
  return data ? { activity: [data as ActivityEvent] } : {};
}

/** Credits a completed task to the first agent with this role. Returns null when the agent is paused or missing. */
export async function creditAgent(supabase: Supa, role: AgentRole): Promise<Agent | null> {
  const { data: agent } = await supabase.from("ai_agents").select("*").eq("role_type", role).order("created_at").limit(1).maybeSingle();
  if (!agent || agent.status !== "Active") return null;
  const { data } = await supabase
    .from("ai_agents")
    .update({ tasks_completed: agent.tasks_completed + 1 })
    .eq("id", agent.id)
    .select()
    .single();
  return (data as Agent) ?? null;
}

type Subject = { deal?: Deal; ticket?: Ticket; invoice?: Invoice };

/**
 * Runs every active automation listening for `trigger` against the record that fired it.
 * Automations do not chain: actions performed here never fire further triggers.
 */
export async function runAutomations(supabase: Supa, trigger: TriggerKey, subject: Subject): Promise<{ patch: Patch; notices: string[] }> {
  const { data: rules } = await supabase
    .from("workflow_automations")
    .select("*")
    .eq("trigger_event", trigger)
    .eq("is_active", true);
  if (!rules?.length) return { patch: {}, notices: [] };

  const patches: Patch[] = [];
  const notices: string[] = [];

  for (const rule of rules) {
    if (!isActionKey(rule.action_task) || ACTIONS[rule.action_task].subject !== subjectKind(subject)) continue;
    const result = await performAction(supabase, rule.action_task, subject);
    if (!result) continue;
    patches.push(result.patch);
    notices.push(`⚡ ${rule.name}: ${result.notice}`);

    const { data: updated } = await supabase
      .from("workflow_automations")
      .update({ runs_count: rule.runs_count + 1 })
      .eq("id", rule.id)
      .select()
      .single();
    if (updated) patches.push({ automations: [updated] });
    patches.push(await logActivity(supabase, "flow", `${rule.name} ran — ${result.notice}`));
  }
  return { patch: mergePatches(...patches), notices };
}

function subjectKind(s: Subject) {
  return s.deal ? "deal" : s.ticket ? "ticket" : "invoice";
}

async function performAction(
  supabase: Supa,
  action: keyof typeof ACTIONS,
  { deal, ticket, invoice }: Subject,
): Promise<{ patch: Patch; notice: string } | null> {
  switch (action) {
    case "invoice.create_draft": {
      if (!deal) return null;
      const { count } = await supabase.from("invoices").select("id", { count: "exact", head: true }).eq("deal_id", deal.id);
      if (count) return null;
      const { data, error } = await supabase
        .from("invoices")
        .insert({ deal_id: deal.id, account_name: deal.account_name, amount: deal.amount, status: "Draft", due_date: addDaysIso(30) })
        .select()
        .single();
      if (error || !data) return null;
      return { patch: { invoices: [data as Invoice] }, notice: `draft ${data.invoice_number} created in Books` };
    }
    case "dealroom.notify": {
      if (!deal) return null;
      return { patch: {}, notice: `Deal Room for ${deal.account_name} notified about "${deal.title}" (${deal.stage})` };
    }
    case "sales.assign_sdr": {
      if (!deal) return null;
      const agent = await creditAgent(supabase, "SDR Prospecting Agent");
      if (!agent) return { patch: {}, notice: "skipped — the SDR agent is paused" };
      return { patch: { agents: [agent] }, notice: `${agent.name} enriched ${deal.account_name} and started a 4-step sequence` };
    }
    case "ticket.ai_draft": {
      if (!ticket || ticket.ai_suggested_reply) return null;
      const agent = await creditAgent(supabase, "Tier-1 Support Agent");
      if (!agent) return { patch: {}, notice: "skipped — the Tier-1 Support agent is paused" };
      const [deals, invoices, agents] = await Promise.all([
        supabase.from("deals").select("*").eq("account_name", ticket.account_name),
        supabase.from("invoices").select("*").eq("account_name", ticket.account_name),
        supabase.from("ai_agents").select("*"),
      ]);
      const reply = draftReply(ticket, {
        deals: (deals.data ?? []) as Deal[],
        invoices: (invoices.data ?? []) as Invoice[],
        agents: (agents.data ?? []) as Agent[],
      });
      const { data } = await supabase
        .from("tickets")
        .update({ ai_suggested_reply: reply, status: ticket.status === "Open" ? "AI Triaged" : ticket.status })
        .eq("id", ticket.id)
        .select()
        .single();
      if (!data) return null;
      return { patch: { tickets: [data as Ticket], agents: [agent] }, notice: `${agent.name} drafted a reply for ${ticket.ticket_number}` };
    }
    case "ticket.escalate": {
      if (!ticket || ticket.priority === "Critical") return null;
      const { data } = await supabase.from("tickets").update({ priority: "Critical" }).eq("id", ticket.id).select().single();
      if (!data) return null;
      return { patch: { tickets: [data as Ticket] }, notice: `${ticket.ticket_number} escalated to Critical and on-call paged` };
    }
    case "invoice.payment_reminder": {
      if (!invoice) return null;
      const agent = await creditAgent(supabase, "Billing & Collections Agent");
      if (!agent) return { patch: {}, notice: "skipped — the Collections agent is paused" };
      return { patch: { agents: [agent] }, notice: `${agent.name} sent a payment reminder for ${invoice.invoice_number} to ${invoice.account_name}` };
    }
    case "deal.create_renewal": {
      if (!invoice) return null;
      const { data } = await supabase
        .from("deals")
        .insert({ title: `Renewal: ${invoice.account_name}`, account_name: invoice.account_name, amount: invoice.amount, stage: "Discovery", ai_win_probability: 35, owner_name: "Nova (AI)" })
        .select()
        .single();
      if (!data) return null;
      return { patch: { deals: [data as Deal] }, notice: `renewal deal opened for ${invoice.account_name}` };
    }
  }
}
