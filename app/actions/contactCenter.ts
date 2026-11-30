"use server";

import { z } from "zod";
import { addDaysIso, formatDuration } from "@/lib/workspace/format";
import { logActivity, mergePatches, runAutomations, type Supa } from "@/lib/workspace/server";
import {
  CALL_DIRECTIONS,
  CAMPAIGN_STATUSES,
  DIALER_MODES,
  DISPOSITIONS,
  PRESENCE,
  ROUTING_STRATEGIES,
  SENTIMENTS,
  type ActionResult,
  type CallQueue,
  type Campaign,
  type Invoice,
  type Patch,
  type RosterAgent,
  type Ticket,
  type VoiceCall,
} from "@/lib/workspace/types";
import { isSupabaseConfigured } from "@/utils/supabase/env";
import { createClient } from "@/utils/supabase/server";

async function session(): Promise<Supa | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user ? supabase : null;
}

const EXPIRED = { ok: false as const, error: "Your session has expired. Sign in again to keep working." };
const ok = <T,>(data: T, patch: Patch = {}, notices: string[] = []): ActionResult<T> => ({ ok: true, data, patch, notices });
function fail(message: string, cause?: { message: string } | null): ActionResult<never> {
  if (cause) console.error("[contactCenter]", message, cause.message);
  return { ok: false, error: message };
}
const uuid = z.uuid();
const phone = z.string().trim().regex(/^\+?[0-9 ()-]{3,20}$/, "Enter a valid phone number.");

// ---- Agent presence -------------------------------------------------------

export async function setPresence(status: (typeof PRESENCE)[number], topic?: string | null): Promise<ActionResult<RosterAgent>> {
  const supabase = await session();
  if (!supabase) return EXPIRED;
  if (!PRESENCE.includes(status)) return fail("Unknown presence status.");

  const { data, error } = await supabase
    .from("agent_roster")
    .update({ presence_status: status, current_call_topic: status === "On Call" ? (topic ?? null)?.slice(0, 160) ?? null : null, status_since: new Date().toISOString() })
    .eq("is_self", true)
    .select()
    .single();
  if (error || !data) return fail("Couldn't update your status.", error);
  return ok(data as RosterAgent);
}

// ---- Call wrap-up (After-Call Work) --------------------------------------

const transcriptLine = z.object({
  t: z.number().int().min(0).max(36000),
  speaker: z.enum(["Caller", "Agent", "AI", "Supervisor"]),
  text: z.string().max(1000),
});

const callSchema = z.object({
  caller_name: z.string().trim().min(1).max(120),
  caller_phone: phone,
  account_name: z.string().trim().max(160).nullable(),
  direction: z.enum(CALL_DIRECTIONS),
  queue_name: z.string().trim().max(80).nullable(),
  duration_seconds: z.number().int().min(0).max(36000),
  wait_seconds: z.number().int().min(0).max(3600),
  sentiment: z.enum(SENTIMENTS),
  disposition: z.enum(DISPOSITIONS),
  transcript: z.array(transcriptLine).max(500),
  ai_summary: z.string().trim().max(2000),
  campaign_id: z.uuid().nullable().optional(),
});

export type CallLogInput = z.input<typeof callSchema>;

const TRIGGER_FOR: Partial<Record<(typeof DISPOSITIONS)[number], "call.sale_closed" | "call.escalated" | "call.callback_scheduled">> = {
  "Sale Closed": "call.sale_closed",
  Escalated: "call.escalated",
  "Callback Scheduled": "call.callback_scheduled",
};

/** Saves the call log + transcript, credits the agent, updates the dialer campaign and runs call automations. */
export async function logCall(input: CallLogInput): Promise<ActionResult<VoiceCall>> {
  const supabase = await session();
  if (!supabase) return EXPIRED;
  const parsed = callSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const v = parsed.data;

  const { data, error } = await supabase
    .from("voice_calls")
    .insert({
      caller_name: v.caller_name,
      caller_phone: v.caller_phone,
      account_name: v.account_name || null,
      direction: v.direction,
      queue_name: v.queue_name,
      duration_seconds: v.duration_seconds,
      wait_seconds: v.wait_seconds,
      sentiment: v.sentiment,
      disposition: v.disposition,
      transcript_json: v.transcript,
      ai_summary: v.ai_summary,
    })
    .select()
    .single();
  if (error || !data) return fail("Couldn't save the call log.", error);
  const call = data as unknown as VoiceCall;

  const patches: Patch[] = [{ calls: [call] }];

  const { data: self } = await supabase.from("agent_roster").select("id, calls_handled_today").eq("is_self", true).maybeSingle();
  if (self) {
    const { data: roster } = await supabase
      .from("agent_roster")
      .update({ calls_handled_today: self.calls_handled_today + 1 })
      .eq("id", self.id)
      .select()
      .single();
    if (roster) patches.push({ roster: [roster as RosterAgent] });
  }

  if (v.campaign_id) {
    const { data: c } = await supabase.from("dialer_campaigns").select("*").eq("id", v.campaign_id).maybeSingle();
    if (c) {
      const voicemail = v.disposition === "Voicemail Left";
      const { data: updated } = await supabase
        .from("dialer_campaigns")
        .update(voicemail ? { voicemails_dropped: c.voicemails_dropped + 1 } : { connected_count: Math.min(c.total_leads, c.connected_count + 1) })
        .eq("id", c.id)
        .select()
        .single();
      if (updated) patches.push({ campaigns: [updated as Campaign] });
    }
  }

  patches.push(
    await logActivity(
      supabase,
      "voice",
      `${v.direction} call with ${v.caller_name}${v.account_name ? ` (${v.account_name})` : ""} · ${formatDuration(v.duration_seconds * 1000)} · ${v.disposition}`,
    ),
  );

  const trigger = TRIGGER_FOR[v.disposition];
  const auto = trigger ? await runAutomations(supabase, trigger, { call }) : { patch: {}, notices: [] };
  return ok(call, mergePatches(...patches, auto.patch), auto.notices);
}

// ---- Real-time assist actions --------------------------------------------

/** Sends (or re-sends) a secure payment link for an unpaid invoice. */
export async function sendPaymentLink(invoiceId: string, callerPhone: string): Promise<ActionResult<Invoice>> {
  const supabase = await session();
  if (!supabase) return EXPIRED;
  if (!uuid.safeParse(invoiceId).success || !phone.safeParse(callerPhone).success) return fail("Invalid payment link request.");

  const { data: inv } = await supabase.from("invoices").select("*").eq("id", invoiceId).maybeSingle();
  if (!inv) return fail("That invoice no longer exists.");
  if (inv.status === "Paid") return fail(`${inv.invoice_number} is already paid.`);

  const { data, error } = await supabase
    .from("invoices")
    .update(inv.status === "Draft" ? { status: "Sent", due_date: addDaysIso(14) } : {})
    .eq("id", invoiceId)
    .select()
    .single();
  if (error || !data) return fail("Couldn't send the payment link.", error);
  const activity = await logActivity(supabase, "finance", `Secure payment link for ${inv.invoice_number} sent by SMS to ${callerPhone}`);
  return ok(data as Invoice, mergePatches({ invoices: [data as Invoice] }, activity));
}

const escalationSchema = z.object({
  account_name: z.string().trim().min(2).max(160),
  subject: z.string().trim().min(3).max(240),
  context: z.string().trim().max(2000).optional(),
});

/** Opens a Critical voice ticket mid-call so engineering is engaged before the caller hangs up. */
export async function createEscalationTicket(input: z.input<typeof escalationSchema>): Promise<ActionResult<Ticket>> {
  const supabase = await session();
  if (!supabase) return EXPIRED;
  const parsed = escalationSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  const { data, error } = await supabase
    .from("tickets")
    .insert({
      account_name: parsed.data.account_name,
      subject: parsed.data.subject,
      channel: "Voice",
      priority: "Critical",
      status: "In Progress",
      ai_suggested_reply: parsed.data.context ?? null,
    })
    .select()
    .single();
  if (error || !data) return fail("Couldn't open the escalation ticket.", error);
  const ticket = data as Ticket;
  const activity = await logActivity(supabase, "service", `Critical ticket ${ticket.ticket_number} opened live from a call with ${ticket.account_name}`);
  return ok(ticket, mergePatches({ tickets: [ticket] }, activity));
}

// ---- IVR & queues ---------------------------------------------------------

const queueSchema = z.object({
  queue_name: z.string().trim().min(2, "Name the queue.").max(80),
  ivr_keypress: z.string().regex(/^Press [0-9]$/, "Pick a keypress."),
  routing_strategy: z.enum(ROUTING_STRATEGIES),
  sla_target_seconds: z.coerce.number().int().min(5, "SLA must be at least 5 seconds.").max(3600),
  callback_enabled: z.boolean(),
});

export async function createQueue(input: z.input<typeof queueSchema>): Promise<ActionResult<CallQueue>> {
  const supabase = await session();
  if (!supabase) return EXPIRED;
  const parsed = queueSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  const { data, error } = await supabase.from("call_queues").insert({ ...parsed.data, waiting_calls: 0, active_agents: 1 }).select().single();
  if (error?.code === "23505") return fail(`${parsed.data.ivr_keypress} is already routed to another queue.`);
  if (error || !data) return fail("Couldn't add the routing rule.", error);
  const activity = await logActivity(supabase, "voice", `IVR rule added: ${data.ivr_keypress} → ${data.queue_name} (${data.routing_strategy})`);
  return ok(data as CallQueue, mergePatches({ queues: [data as CallQueue] }, activity));
}

export async function updateQueue(id: string, changes: Partial<z.input<typeof queueSchema>>): Promise<ActionResult<CallQueue>> {
  const supabase = await session();
  if (!supabase) return EXPIRED;
  const parsed = queueSchema.partial().safeParse(changes);
  if (!uuid.safeParse(id).success || !parsed.success) return fail(parsed.success ? "Invalid queue." : parsed.error.issues[0].message);

  const { data, error } = await supabase.from("call_queues").update(parsed.data).eq("id", id).select().single();
  if (error?.code === "23505") return fail("That keypress is already routed to another queue.");
  if (error || !data) return fail("Couldn't update the queue.", error);
  return ok(data as CallQueue, { queues: [data as CallQueue] });
}

export async function removeQueue(id: string): Promise<ActionResult<{ id: string }>> {
  const supabase = await session();
  if (!supabase) return EXPIRED;
  if (!uuid.safeParse(id).success) return fail("Invalid queue.");
  const { data, error } = await supabase.from("call_queues").delete().eq("id", id).select("queue_name, ivr_keypress").maybeSingle();
  if (error) return fail("Couldn't remove the queue.", error);
  const activity = data ? await logActivity(supabase, "voice", `IVR rule removed: ${data.ivr_keypress} → ${data.queue_name}`) : {};
  return ok({ id }, activity);
}

// ---- Dialer campaigns -----------------------------------------------------

const campaignSchema = z.object({
  campaign_name: z.string().trim().min(2, "Name the campaign.").max(120),
  dialer_mode: z.enum(DIALER_MODES),
  total_leads: z.coerce.number().int().min(1, "Add at least one lead.").max(100000),
  voicemail_drop_template: z.string().trim().min(10, "Write a voicemail script (10+ characters).").max(1000),
});

export async function createCampaign(input: z.input<typeof campaignSchema>): Promise<ActionResult<Campaign>> {
  const supabase = await session();
  if (!supabase) return EXPIRED;
  const parsed = campaignSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const { data, error } = await supabase.from("dialer_campaigns").insert({ ...parsed.data, status: "Paused" }).select().single();
  if (error || !data) return fail("Couldn't create the campaign.", error);
  const activity = await logActivity(supabase, "voice", `Dialer campaign "${data.campaign_name}" created (${data.dialer_mode}, ${data.total_leads} leads)`);
  return ok(data as Campaign, mergePatches({ campaigns: [data as Campaign] }, activity));
}

const campaignUpdateSchema = z
  .object({
    status: z.enum(CAMPAIGN_STATUSES).optional(),
    dialer_mode: z.enum(DIALER_MODES).optional(),
    voicemail_drop_template: z.string().trim().min(10).max(1000).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, "Nothing to update.");

export async function updateCampaign(id: string, changes: z.input<typeof campaignUpdateSchema>): Promise<ActionResult<Campaign>> {
  const supabase = await session();
  if (!supabase) return EXPIRED;
  const parsed = campaignUpdateSchema.safeParse(changes);
  if (!uuid.safeParse(id).success || !parsed.success) return fail(parsed.success ? "Invalid campaign." : parsed.error.issues[0].message);
  const { data, error } = await supabase.from("dialer_campaigns").update(parsed.data).eq("id", id).select().single();
  if (error || !data) return fail("Couldn't update the campaign.", error);
  const activity = parsed.data.status ? await logActivity(supabase, "voice", `Dialer campaign "${data.campaign_name}" ${parsed.data.status.toLowerCase()}`) : {};
  return ok(data as Campaign, mergePatches({ campaigns: [data as Campaign] }, activity));
}

// ---- Supervisor monitoring -----------------------------------------------

export async function logSupervision(agentId: string, mode: "listen" | "whisper" | "barge", note?: string): Promise<ActionResult<{ id: string }>> {
  const supabase = await session();
  if (!supabase) return EXPIRED;
  if (!uuid.safeParse(agentId).success) return fail("Invalid agent.");
  const { data: agent } = await supabase.from("agent_roster").select("agent_name, current_call_topic").eq("id", agentId).maybeSingle();
  if (!agent) return fail("That agent is no longer on the roster.");
  const verb = { listen: "listened in on", whisper: "whispered to", barge: "barged into the call of" }[mode];
  const activity = await logActivity(
    supabase,
    "voice",
    `Supervisor ${verb} ${agent.agent_name}${agent.current_call_topic ? ` · ${agent.current_call_topic}` : ""}${note ? ` — “${note.slice(0, 120)}”` : ""}`,
  );
  return ok({ id: agentId }, activity);
}
