export type Subject = "deal" | "ticket" | "invoice" | "call";

export const TRIGGERS = {
  "deal.created": { label: "When a deal is created", subject: "deal", app: "Sales CRM" },
  "deal.closed_won": { label: "When Deal Stage = Closed Won", subject: "deal", app: "Sales CRM" },
  "deal.closed_lost": { label: "When Deal Stage = Closed Lost", subject: "deal", app: "Sales CRM" },
  "ticket.created": { label: "When a support ticket is created", subject: "ticket", app: "Service Desk" },
  "ticket.critical": { label: "When ticket priority = Critical", subject: "ticket", app: "Service Desk" },
  "invoice.overdue": { label: "When an invoice becomes Overdue", subject: "invoice", app: "Books" },
  "invoice.paid": { label: "When an invoice is Paid", subject: "invoice", app: "Books" },
  "call.sale_closed": { label: "When Call Disposition = Sale Closed", subject: "call", app: "Voice" },
  "call.escalated": { label: "When Call Disposition = Escalated", subject: "call", app: "Voice" },
  "call.callback_scheduled": { label: "When a callback is scheduled", subject: "call", app: "Voice" },
} as const satisfies Record<string, { label: string; subject: Subject; app: string }>;

export const ACTIONS = {
  "invoice.create_draft": {
    label: "Auto-create Draft Invoice in Books",
    subject: "deal",
    app: "Books",
    onlyFor: ["deal.closed_won"],
  },
  "dealroom.notify": { label: "Notify the account's Deal Room", subject: "deal", app: "Deal Rooms", onlyFor: null },
  "sales.assign_sdr": { label: "Assign Nova (SDR Agent) to enrich & sequence", subject: "deal", app: "AI Agents", onlyFor: null },
  "ticket.ai_draft": { label: "Generate AI Agent reply draft", subject: "ticket", app: "AI Agents", onlyFor: null },
  "ticket.escalate": { label: "Escalate to Critical & page on-call", subject: "ticket", app: "Service Desk", onlyFor: ["ticket.created"] },
  "invoice.payment_reminder": {
    label: "Ledger (Collections Agent) sends reminder",
    subject: "invoice",
    app: "AI Agents",
    onlyFor: ["invoice.overdue"],
  },
  "deal.create_renewal": { label: "Open a renewal deal in Sales CRM", subject: "invoice", app: "Sales CRM", onlyFor: ["invoice.paid"] },
  "deal.win_and_invoice": {
    label: "Move Deal to Closed Won & Auto-Send Invoice",
    subject: "call",
    app: "Sales CRM + Books",
    onlyFor: ["call.sale_closed"],
  },
  "ticket.create_from_call": { label: "Open a Critical ticket with the transcript", subject: "call", app: "Service Desk", onlyFor: null },
  "call.notify_supervisor": { label: "Alert the supervisor on the wallboard", subject: "call", app: "Wallboard", onlyFor: null },
} as const satisfies Record<string, { label: string; subject: Subject; app: string; onlyFor: readonly string[] | null }>;

export type TriggerKey = keyof typeof TRIGGERS;
export type ActionKey = keyof typeof ACTIONS;

export const TRIGGER_KEYS = Object.keys(TRIGGERS) as TriggerKey[];
export const ACTION_KEYS = Object.keys(ACTIONS) as ActionKey[];

export function isTriggerKey(v: string): v is TriggerKey {
  return v in TRIGGERS;
}
export function isActionKey(v: string): v is ActionKey {
  return v in ACTIONS;
}

export function actionsFor(trigger: TriggerKey): ActionKey[] {
  const subject = TRIGGERS[trigger].subject;
  return ACTION_KEYS.filter((a) => {
    const def = ACTIONS[a];
    if (def.subject !== subject) return false;
    return def.onlyFor === null || (def.onlyFor as readonly string[]).includes(trigger);
  });
}

export function triggerLabel(key: string) {
  return isTriggerKey(key) ? TRIGGERS[key].label : key;
}
export function actionLabel(key: string) {
  return isActionKey(key) ? ACTIONS[key].label : key;
}
