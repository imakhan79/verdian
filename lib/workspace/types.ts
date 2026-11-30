import type { Database } from "@/types/database";

type Rows = Database["public"]["Tables"];

export const DEAL_STAGES = ["Discovery", "Proposal", "Negotiation", "Closed Won", "Closed Lost"] as const;
export const OPEN_STAGES = ["Discovery", "Proposal", "Negotiation"] as const;
export const TICKET_CHANNELS = ["Voice", "WhatsApp", "Live Chat", "Email", "Portal"] as const;
export const CALL_DIRECTIONS = ["Inbound", "Outbound", "AI Handover"] as const;
export const SENTIMENTS = ["Positive", "Neutral", "Frustrated"] as const;
export const DISPOSITIONS = ["Resolved", "Escalated", "Callback Scheduled", "Voicemail Left", "Sale Closed"] as const;
export const ROUTING_STRATEGIES = ["Skills-Based", "Round Robin", "Least Occupied"] as const;
export const DIALER_MODES = ["Power Dialer", "Predictive", "Preview"] as const;
export const CAMPAIGN_STATUSES = ["Running", "Paused", "Completed"] as const;
export const ROSTER_ROLES = ["Senior Support", "SDR Outbound", "Billing Specialist", "AI Voice Agent"] as const;
export const PRESENCE = ["Available", "On Call", "After-Call Work", "Break", "Offline"] as const;
export const TICKET_PRIORITIES = ["Low", "Medium", "High", "Critical"] as const;
export const TICKET_STATUSES = ["Open", "AI Triaged", "In Progress", "Resolved"] as const;
export const INVOICE_STATUSES = ["Draft", "Sent", "Paid", "Overdue"] as const;
export const AGENT_ROLES = [
  "SDR Prospecting Agent",
  "Tier-1 Support Agent",
  "Billing & Collections Agent",
  "Data Hygiene Agent",
] as const;
export const AGENT_STATUSES = ["Active", "Paused"] as const;
export const ACTIVITY_MODULES = ["sales", "service", "finance", "flow", "agents", "system", "voice"] as const;

export type DealStage = (typeof DEAL_STAGES)[number];
export type TicketChannel = (typeof TICKET_CHANNELS)[number];
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];
export type TicketStatus = (typeof TICKET_STATUSES)[number];
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];
export type AgentRole = (typeof AGENT_ROLES)[number];
export type AgentStatus = (typeof AGENT_STATUSES)[number];
export type ActivityModule = (typeof ACTIVITY_MODULES)[number];

export type Deal = Omit<Rows["deals"]["Row"], "stage"> & { stage: DealStage };
export type Ticket = Omit<Rows["tickets"]["Row"], "channel" | "priority" | "status"> & {
  channel: TicketChannel;
  priority: TicketPriority;
  status: TicketStatus;
};
export type Invoice = Omit<Rows["invoices"]["Row"], "status"> & { status: InvoiceStatus };
export type Automation = Rows["workflow_automations"]["Row"];
export type Agent = Omit<Rows["ai_agents"]["Row"], "role_type" | "status"> & { role_type: AgentRole; status: AgentStatus };
export type ActivityEvent = Omit<Rows["activity_events"]["Row"], "module"> & { module: ActivityModule };

export type CallDirection = (typeof CALL_DIRECTIONS)[number];
export type Sentiment = (typeof SENTIMENTS)[number];
export type Disposition = (typeof DISPOSITIONS)[number];
export type RoutingStrategy = (typeof ROUTING_STRATEGIES)[number];
export type DialerMode = (typeof DIALER_MODES)[number];
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];
export type RosterRole = (typeof ROSTER_ROLES)[number];
export type Presence = (typeof PRESENCE)[number];

export type TranscriptLine = { t: number; speaker: "Caller" | "Agent" | "AI" | "Supervisor"; text: string };

export type VoiceCall = Omit<Rows["voice_calls"]["Row"], "direction" | "sentiment" | "disposition" | "transcript_json"> & {
  direction: CallDirection;
  sentiment: Sentiment;
  disposition: Disposition;
  transcript_json: TranscriptLine[];
};
export type CallQueue = Omit<Rows["call_queues"]["Row"], "routing_strategy"> & { routing_strategy: RoutingStrategy };
export type Campaign = Omit<Rows["dialer_campaigns"]["Row"], "dialer_mode" | "status"> & { dialer_mode: DialerMode; status: CampaignStatus };
export type RosterAgent = Omit<Rows["agent_roster"]["Row"], "role" | "presence_status"> & { role: RosterRole; presence_status: Presence };
export type KbArticle = Rows["kb_articles"]["Row"];

export type WorkspaceData = {
  deals: Deal[];
  tickets: Ticket[];
  invoices: Invoice[];
  automations: Automation[];
  agents: Agent[];
  activity: ActivityEvent[];
  calls: VoiceCall[];
  queues: CallQueue[];
  campaigns: Campaign[];
  roster: RosterAgent[];
  kb: KbArticle[];
};

export type Collection = keyof WorkspaceData;

/** Rows created or changed by a mutation (including automation side effects), merged into client state. */
export type Patch = { [K in Collection]?: WorkspaceData[K] };

export type ActionResult<T = undefined> =
  | { ok: true; data: T; patch: Patch; notices: string[] }
  | { ok: false; error: string };

export const TABLE_FOR: Record<Collection, keyof Rows> = {
  deals: "deals",
  tickets: "tickets",
  invoices: "invoices",
  automations: "workflow_automations",
  agents: "ai_agents",
  activity: "activity_events",
  calls: "voice_calls",
  queues: "call_queues",
  campaigns: "dialer_campaigns",
  roster: "agent_roster",
  kb: "kb_articles",
};
