"use server";

import { z } from "zod";
import { DEMO_SOURCES, SEAT_COUNTS, USE_CASES, type DemoField, type DemoState } from "@/lib/demo";
import { draftReply, winProbability } from "@/lib/workspace/ai";
import { actionsFor, isActionKey, isTriggerKey } from "@/lib/workspace/catalog";
import { addDaysIso, money } from "@/lib/workspace/format";
import { creditAgent, loadWorkspace, logActivity, mergePatches, runAutomations, type Supa } from "@/lib/workspace/server";
import {
  AGENT_STATUSES,
  DEAL_STAGES,
  INVOICE_STATUSES,
  TICKET_CHANNELS,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type ActionResult,
  type Agent,
  type Automation,
  type Deal,
  type Invoice,
  type Patch,
  type Ticket,
  type WorkspaceData,
} from "@/lib/workspace/types";
import { isSupabaseConfigured } from "@/utils/supabase/env";
import { createClient } from "@/utils/supabase/server";

// ---------------------------------------------------------------------------
// Public lead capture
// ---------------------------------------------------------------------------

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "hotmail.com", "outlook.com", "live.com",
  "aol.com", "icloud.com", "me.com", "proton.me", "protonmail.com", "gmx.com", "mail.com", "yandex.com",
]);

const workEmail = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your work email.")
  .max(254, "That email is too long.")
  .pipe(z.email("Enter a valid email address."))
  .refine((v) => !FREE_EMAIL_DOMAINS.has(v.split("@")[1] ?? ""), "Please use your company email address.");

const companyName = z.string().trim().min(2, "Enter your company name.").max(160, "Company name is too long.");

const demoSchema = z.discriminatedUnion("source", [
  z.object({
    source: z.literal("hero_modal"),
    full_name: z.string().trim().min(2, "Enter your full name.").max(120, "Name is too long."),
    work_email: workEmail,
    company_name: companyName,
    agent_seat_count: z.enum(SEAT_COUNTS, { error: "Select your agent seat count." }),
    primary_use_case: z.enum(USE_CASES, { error: "Choose your primary use case." }),
  }),
  z.object({
    source: z.literal("cta_banner"),
    work_email: workEmail,
    company_name: companyName,
    primary_use_case: z.enum(USE_CASES).optional(),
  }),
]);

const DEMO_FIELDS: DemoField[] = ["full_name", "work_email", "company_name", "agent_seat_count", "primary_use_case"];

function read(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v : undefined;
}

export async function submitDemoRequest(_prev: DemoState, formData: FormData): Promise<DemoState> {
  const values = Object.fromEntries(DEMO_FIELDS.map((f) => [f, read(formData, f) ?? ""])) as DemoState["values"];

  // Honeypot: real people never see or fill this field. Pretend success so bots learn nothing.
  if (read(formData, "website")) return { status: "success", message: "Thanks — we'll be in touch shortly.", fieldErrors: {}, values: {} };

  const source = read(formData, "source");
  if (!DEMO_SOURCES.includes(source as (typeof DEMO_SOURCES)[number])) {
    return { status: "error", message: "Something went wrong. Please refresh and try again.", fieldErrors: {}, values };
  }

  const parsed = demoSchema.safeParse({
    source,
    full_name: read(formData, "full_name"),
    work_email: read(formData, "work_email"),
    company_name: read(formData, "company_name"),
    agent_seat_count: read(formData, "agent_seat_count") || undefined,
    primary_use_case: read(formData, "primary_use_case") || undefined,
  });
  if (!parsed.success) {
    const fieldErrors: DemoState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as DemoField;
      if (DEMO_FIELDS.includes(key) && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors, values };
  }

  if (!isSupabaseConfigured) {
    return { status: "error", message: "Lead capture isn't connected yet: add your Supabase URL and key to .env.local.", fieldErrors: {}, values };
  }

  const d = parsed.data;
  const supabase = await createClient();
  // No .select(): demo_requests has no SELECT policy, so a returning insert would be rejected.
  const { error } = await supabase.from("demo_requests").insert({
    source: d.source,
    work_email: d.work_email,
    company_name: d.company_name,
    full_name: d.source === "hero_modal" ? d.full_name : null,
    agent_seat_count: d.source === "hero_modal" ? d.agent_seat_count : null,
    primary_use_case: d.primary_use_case ?? null,
  });
  if (error) {
    console.error("[submitDemoRequest] insert failed", error.code, error.message);
    return { status: "error", message: "We couldn't submit your request right now. Please try again in a moment.", fieldErrors: {}, values };
  }

  const firstName = d.source === "hero_modal" ? d.full_name.split(/\s+/)[0] : null;
  return {
    status: "success",
    message: firstName
      ? `Thanks, ${firstName}. A Veridian One solutions architect will reach out to ${d.work_email} within one business day.`
      : `You're on the list. We'll send your personalised Veridian One walkthrough to ${d.work_email}.`,
    fieldErrors: {},
    values: {},
  };
}

// ---------------------------------------------------------------------------
// Workspace mutations. Every call runs as the signed-in user; RLS scopes rows.
// ---------------------------------------------------------------------------

type Session = { supabase: Supa };

async function session(): Promise<Session | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user ? { supabase } : null;
}

const EXPIRED = { ok: false as const, error: "Your session has expired. Sign in again to keep working." };

function ok<T>(data: T, patch: Patch = {}, notices: string[] = []): ActionResult<T> {
  return { ok: true, data, patch, notices };
}

function fail(message: string, cause?: { message: string } | null): ActionResult<never> {
  if (cause) console.error("[workspace]", message, cause.message);
  return { ok: false, error: message };
}

const uuid = z.uuid();

// ---- Deals ----------------------------------------------------------------

const newDealSchema = z.object({
  title: z.string().trim().min(2, "Give the deal a title.").max(160),
  account_name: z.string().trim().min(2, "Enter the account name.").max(160),
  contact_email: z.union([z.literal(""), z.email("Enter a valid contact email.")]).optional(),
  contact_phone: z.union([z.literal(""), z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number.")]).optional(),
  amount: z.coerce.number().min(0, "Amount can't be negative.").max(1_000_000_000),
  stage: z.enum(DEAL_STAGES),
  owner_name: z.string().trim().max(80).optional(),
});

export type NewDealInput = z.input<typeof newDealSchema>;

export async function createDeal(input: NewDealInput): Promise<ActionResult<Deal>> {
  const s = await session();
  if (!s) return EXPIRED;
  const parsed = newDealSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const v = parsed.data;

  const { data, error } = await s.supabase
    .from("deals")
    .insert({
      title: v.title,
      account_name: v.account_name,
      contact_email: v.contact_email || null,
      contact_phone: v.contact_phone || null,
      amount: v.amount,
      stage: v.stage,
      owner_name: v.owner_name || "You",
      ai_win_probability: winProbability(v.stage, v.amount, Boolean(v.contact_email)),
    })
    .select()
    .single();
  if (error || !data) return fail("Couldn't create the deal.", error);
  const deal = data as Deal;

  const activity = await logActivity(s.supabase, "sales", `${deal.title} created for ${deal.account_name} (${money(deal.amount)})`);
  const created = await runAutomations(s.supabase, "deal.created", { deal });
  const won = deal.stage === "Closed Won" ? await runAutomations(s.supabase, "deal.closed_won", { deal }) : { patch: {}, notices: [] };
  return ok(deal, mergePatches({ deals: [deal] }, activity, created.patch, won.patch), [...created.notices, ...won.notices]);
}

export async function updateDealStage(id: string, stage: (typeof DEAL_STAGES)[number]): Promise<ActionResult<Deal>> {
  const s = await session();
  if (!s) return EXPIRED;
  if (!uuid.safeParse(id).success || !DEAL_STAGES.includes(stage)) return fail("Invalid deal update.");

  const { data: current } = await s.supabase.from("deals").select("*").eq("id", id).maybeSingle();
  if (!current) return fail("That deal no longer exists.");
  if (current.stage === stage) return ok(current as Deal);

  const { data, error } = await s.supabase
    .from("deals")
    .update({ stage, ai_win_probability: winProbability(stage, current.amount, Boolean(current.contact_email)) })
    .eq("id", id)
    .select()
    .single();
  if (error || !data) return fail("Couldn't move the deal.", error);
  const deal = data as Deal;

  const activity = await logActivity(s.supabase, "sales", `${deal.title} moved from ${current.stage} to ${stage}`);
  const trigger = stage === "Closed Won" ? "deal.closed_won" : stage === "Closed Lost" ? "deal.closed_lost" : null;
  const auto = trigger ? await runAutomations(s.supabase, trigger, { deal }) : { patch: {}, notices: [] };
  return ok(deal, mergePatches({ deals: [deal] }, activity, auto.patch), auto.notices);
}

export async function convertDealToInvoice(dealId: string): Promise<ActionResult<Invoice>> {
  const s = await session();
  if (!s) return EXPIRED;
  if (!uuid.safeParse(dealId).success) return fail("Invalid deal.");

  const { data: deal } = await s.supabase.from("deals").select("*").eq("id", dealId).maybeSingle();
  if (!deal) return fail("That deal no longer exists.");
  if (deal.stage !== "Closed Won") return fail("Only Closed Won deals can be invoiced.");
  if (deal.amount <= 0) return fail("Set an amount on the deal before invoicing it.");

  const { data: existing } = await s.supabase.from("invoices").select("invoice_number").eq("deal_id", dealId).limit(1).maybeSingle();
  if (existing) return fail(`This deal is already invoiced as ${existing.invoice_number}.`);

  const { data, error } = await s.supabase
    .from("invoices")
    .insert({ deal_id: deal.id, account_name: deal.account_name, amount: deal.amount, status: "Draft", due_date: addDaysIso(30) })
    .select()
    .single();
  if (error || !data) return fail("Couldn't create the invoice.", error);
  const invoice = data as Invoice;
  const activity = await logActivity(s.supabase, "finance", `${invoice.invoice_number} drafted from "${deal.title}" (${money(invoice.amount)})`);
  return ok(invoice, mergePatches({ invoices: [invoice] }, activity));
}

// ---- Tickets --------------------------------------------------------------

const newTicketSchema = z.object({
  account_name: z.string().trim().min(2, "Enter the account name.").max(160),
  subject: z.string().trim().min(3, "Describe the issue.").max(240),
  channel: z.enum(TICKET_CHANNELS),
  priority: z.enum(TICKET_PRIORITIES),
});

export type NewTicketInput = z.input<typeof newTicketSchema>;

export async function createTicket(input: NewTicketInput): Promise<ActionResult<Ticket>> {
  const s = await session();
  if (!s) return EXPIRED;
  const parsed = newTicketSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  const { data, error } = await s.supabase.from("tickets").insert(parsed.data).select().single();
  if (error || !data) return fail("Couldn't create the ticket.", error);
  let ticket = data as Ticket;

  const activity = await logActivity(s.supabase, "service", `${ticket.priority} ticket ${ticket.ticket_number} opened by ${ticket.account_name} via ${ticket.channel}`);
  const created = await runAutomations(s.supabase, "ticket.created", { ticket });
  const escalated = created.patch.tickets?.find((t) => t.id === ticket.id);
  if (escalated) ticket = escalated;
  const critical = ticket.priority === "Critical" ? await runAutomations(s.supabase, "ticket.critical", { ticket }) : { patch: {}, notices: [] };
  return ok(ticket, mergePatches({ tickets: [ticket] }, activity, created.patch, critical.patch), [...created.notices, ...critical.notices]);
}

export async function generateTicketDraft(id: string): Promise<ActionResult<Ticket>> {
  const s = await session();
  if (!s) return EXPIRED;
  if (!uuid.safeParse(id).success) return fail("Invalid ticket.");

  const { data: ticket } = await s.supabase.from("tickets").select("*").eq("id", id).maybeSingle();
  if (!ticket) return fail("That ticket no longer exists.");

  const agent = await creditAgent(s.supabase, "Tier-1 Support Agent");
  if (!agent) return fail("Your Tier-1 Support Agent is paused. Resume it in Agent Studio to generate drafts.");

  const [deals, invoices, agents] = await Promise.all([
    s.supabase.from("deals").select("*").eq("account_name", ticket.account_name),
    s.supabase.from("invoices").select("*").eq("account_name", ticket.account_name),
    s.supabase.from("ai_agents").select("*"),
  ]);
  const reply = draftReply(ticket as Ticket, {
    deals: (deals.data ?? []) as Deal[],
    invoices: (invoices.data ?? []) as Invoice[],
    agents: (agents.data ?? []) as Agent[],
  });

  const { data, error } = await s.supabase
    .from("tickets")
    .update({ ai_suggested_reply: reply, status: ticket.status === "Open" ? "AI Triaged" : ticket.status })
    .eq("id", id)
    .select()
    .single();
  if (error || !data) return fail("Couldn't save the draft.", error);
  const updated = data as Ticket;
  const activity = await logActivity(s.supabase, "agents", `${agent.name} drafted a reply for ${updated.ticket_number} (${updated.account_name})`);
  return ok(updated, mergePatches({ tickets: [updated], agents: [agent] }, activity));
}

const ticketUpdateSchema = z
  .object({
    status: z.enum(TICKET_STATUSES).optional(),
    priority: z.enum(TICKET_PRIORITIES).optional(),
    ai_suggested_reply: z.string().max(4000).nullable().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, "Nothing to update.");

export async function updateTicket(id: string, changes: z.input<typeof ticketUpdateSchema>): Promise<ActionResult<Ticket>> {
  const s = await session();
  if (!s) return EXPIRED;
  const parsed = ticketUpdateSchema.safeParse(changes);
  if (!uuid.safeParse(id).success || !parsed.success) return fail("Invalid ticket update.");

  const { data: before } = await s.supabase.from("tickets").select("priority").eq("id", id).maybeSingle();
  const { data, error } = await s.supabase.from("tickets").update(parsed.data).eq("id", id).select().single();
  if (error || !data) return fail("Couldn't update the ticket.", error);
  const ticket = data as Ticket;

  const summary =
    parsed.data.status === "Resolved"
      ? `${ticket.ticket_number} resolved for ${ticket.account_name}${ticket.ai_suggested_reply ? " with the AI-drafted reply" : ""}`
      : `${ticket.ticket_number} updated (${Object.entries(parsed.data).filter(([k]) => k !== "ai_suggested_reply").map(([k, v]) => `${k}: ${v}`).join(", ") || "reply edited"})`;
  const activity = await logActivity(s.supabase, "service", summary);
  const becameCritical = parsed.data.priority === "Critical" && before?.priority !== "Critical";
  const auto = becameCritical ? await runAutomations(s.supabase, "ticket.critical", { ticket }) : { patch: {}, notices: [] };
  return ok(ticket, mergePatches({ tickets: [ticket] }, activity, auto.patch), auto.notices);
}

// ---- Invoices -------------------------------------------------------------

const newInvoiceSchema = z.object({
  account_name: z.string().trim().min(2, "Enter the account name.").max(160),
  amount: z.coerce.number().positive("Amount must be greater than zero.").max(1_000_000_000),
  due_date: z.iso.date("Pick a due date."),
  status: z.enum(["Draft", "Sent"]),
  deal_id: z.uuid().nullable().optional(),
});

export type NewInvoiceInput = z.input<typeof newInvoiceSchema>;

export async function createInvoice(input: NewInvoiceInput): Promise<ActionResult<Invoice>> {
  const s = await session();
  if (!s) return EXPIRED;
  const parsed = newInvoiceSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  if (parsed.data.deal_id) {
    const { data: existing } = await s.supabase.from("invoices").select("invoice_number").eq("deal_id", parsed.data.deal_id).limit(1).maybeSingle();
    if (existing) return fail(`That deal is already invoiced as ${existing.invoice_number}.`);
  }

  const { data, error } = await s.supabase.from("invoices").insert({ ...parsed.data, deal_id: parsed.data.deal_id ?? null }).select().single();
  if (error || !data) return fail("Couldn't create the invoice.", error);
  const invoice = data as Invoice;
  const activity = await logActivity(s.supabase, "finance", `${invoice.invoice_number} ${invoice.status === "Sent" ? "sent to" : "drafted for"} ${invoice.account_name} (${money(invoice.amount)})`);
  return ok(invoice, mergePatches({ invoices: [invoice] }, activity));
}

export async function updateInvoiceStatus(id: string, status: (typeof INVOICE_STATUSES)[number]): Promise<ActionResult<Invoice>> {
  const s = await session();
  if (!s) return EXPIRED;
  if (!uuid.safeParse(id).success || !INVOICE_STATUSES.includes(status)) return fail("Invalid invoice update.");

  const { data: before } = await s.supabase.from("invoices").select("status, due_date").eq("id", id).maybeSingle();
  if (!before) return fail("That invoice no longer exists.");
  if (status === "Overdue" && before.due_date >= new Date().toISOString().slice(0, 10)) {
    return fail("An invoice can only be marked overdue after its due date.");
  }
  if (before.status === status) {
    const { data } = await s.supabase.from("invoices").select("*").eq("id", id).single();
    return ok(data as Invoice);
  }

  const { data, error } = await s.supabase.from("invoices").update({ status }).eq("id", id).select().single();
  if (error || !data) return fail("Couldn't update the invoice.", error);
  const invoice = data as Invoice;

  const verb = { Draft: "moved back to draft", Sent: "sent to", Paid: "paid by", Overdue: "marked overdue for" }[status];
  const activity = await logActivity(s.supabase, "finance", `${invoice.invoice_number} ${verb} ${invoice.account_name} (${money(invoice.amount)})`);
  const trigger = status === "Paid" ? "invoice.paid" : status === "Overdue" ? "invoice.overdue" : null;
  const auto = trigger ? await runAutomations(s.supabase, trigger, { invoice }) : { patch: {}, notices: [] };
  return ok(invoice, mergePatches({ invoices: [invoice] }, activity, auto.patch), auto.notices);
}

// ---- Workflow automations -------------------------------------------------

const newAutomationSchema = z.object({
  name: z.string().trim().min(2, "Name the automation.").max(120),
  trigger_event: z.string().refine(isTriggerKey, "Pick a trigger."),
  action_task: z.string().refine(isActionKey, "Pick an action."),
});

export async function createAutomation(input: z.input<typeof newAutomationSchema>): Promise<ActionResult<Automation>> {
  const s = await session();
  if (!s) return EXPIRED;
  const parsed = newAutomationSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const { trigger_event, action_task } = parsed.data;
  if (!isTriggerKey(trigger_event) || !isActionKey(action_task) || !actionsFor(trigger_event).includes(action_task)) {
    return fail("That action can't run on this trigger.");
  }

  const { data, error } = await s.supabase.from("workflow_automations").insert({ ...parsed.data, is_active: true }).select().single();
  if (error || !data) return fail("Couldn't save the automation.", error);
  const activity = await logActivity(s.supabase, "flow", `Automation "${data.name}" published and active`);
  return ok(data, mergePatches({ automations: [data] }, activity));
}

export async function toggleAutomation(id: string, isActive: boolean): Promise<ActionResult<Automation>> {
  const s = await session();
  if (!s) return EXPIRED;
  if (!uuid.safeParse(id).success) return fail("Invalid automation.");
  const { data, error } = await s.supabase.from("workflow_automations").update({ is_active: isActive }).eq("id", id).select().single();
  if (error || !data) return fail("Couldn't update the automation.", error);
  const activity = await logActivity(s.supabase, "flow", `Automation "${data.name}" ${isActive ? "activated" : "paused"}`);
  return ok(data, mergePatches({ automations: [data] }, activity));
}

export async function removeAutomation(id: string): Promise<ActionResult<{ id: string }>> {
  const s = await session();
  if (!s) return EXPIRED;
  if (!uuid.safeParse(id).success) return fail("Invalid automation.");
  const { data, error } = await s.supabase.from("workflow_automations").delete().eq("id", id).select("name").maybeSingle();
  if (error) return fail("Couldn't remove the automation.", error);
  const activity = data ? await logActivity(s.supabase, "flow", `Automation "${data.name}" removed`) : {};
  return ok({ id }, activity);
}

// ---- AI agents ------------------------------------------------------------

export async function setAgentStatus(id: string, status: (typeof AGENT_STATUSES)[number]): Promise<ActionResult<Agent>> {
  const s = await session();
  if (!s) return EXPIRED;
  if (!uuid.safeParse(id).success || !AGENT_STATUSES.includes(status)) return fail("Invalid agent update.");
  const { data, error } = await s.supabase.from("ai_agents").update({ status }).eq("id", id).select().single();
  if (error || !data) return fail("Couldn't update the agent.", error);
  const agent = data as Agent;
  const activity = await logActivity(s.supabase, "agents", `${agent.name} (${agent.role_type}) ${status === "Active" ? "resumed" : "paused"}`);
  return ok(agent, mergePatches({ agents: [agent] }, activity));
}

// ---- Workspace ------------------------------------------------------------

/** Clears the user's workspace and regenerates the sample data. */
export async function resetWorkspace(): Promise<ActionResult<WorkspaceData>> {
  const s = await session();
  if (!s) return EXPIRED;
  // Invoices first: they reference deals.
  for (const table of [
    "invoices",
    "deals",
    "tickets",
    "workflow_automations",
    "ai_agents",
    "activity_events",
    "voice_calls",
    "call_queues",
    "dialer_campaigns",
    "agent_roster",
    "kb_articles",
  ] as const) {
    const { error } = await s.supabase.from(table).delete().not("id", "is", null);
    if (error) return fail("Couldn't reset the workspace.", error);
  }
  const { error } = await s.supabase.rpc("seed_workspace", { force: true });
  if (error) return fail("Couldn't regenerate the sample data.", error);
  const { error: ccError } = await s.supabase.rpc("seed_contact_center");
  if (ccError) return fail("Couldn't regenerate the contact-center data.", ccError);
  return ok(await loadWorkspace(s.supabase));
}
