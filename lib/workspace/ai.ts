/**
 * Veridian's built-in, deterministic "AI" layer. Every output is derived from live workspace
 * data with explicit rules, so it is explainable and needs no external model or API key.
 */
import { money, moneyCompact, slaRemaining } from "./format";
import { OPEN_STAGES, type Agent, type Deal, type DealStage, type Ticket, type WorkspaceData } from "./types";

const STAGE_BASE: Record<DealStage, number> = {
  Discovery: 20,
  Proposal: 45,
  Negotiation: 70,
  "Closed Won": 100,
  "Closed Lost": 0,
};

/** Win probability from stage, deal size and whether a buyer contact is on record. */
export function winProbability(stage: DealStage, amount: number, hasContact: boolean) {
  if (stage === "Closed Won" || stage === "Closed Lost") return STAGE_BASE[stage];
  let p = STAGE_BASE[stage];
  if (amount > 500_000) p -= 8;
  else if (amount > 250_000) p -= 4;
  else if (amount < 50_000) p += 5;
  if (hasContact) p += 5;
  return Math.max(5, Math.min(95, p));
}

type Topic = "access" | "billing" | "seats" | "data" | "performance" | "general";

function topicOf(subject: string): Topic {
  const s = subject.toLowerCase();
  if (/(sso|login|password|access|mfa|idp|locked)/.test(s)) return "access";
  if (/(invoice|billing|charge|refund|po number|payment)/.test(s)) return "billing";
  if (/(seat|licen[cs]e|add .*users|upgrade|expand)/.test(s)) return "seats";
  if (/(export|consent|audit|gdpr|record|report)/.test(s)) return "data";
  if (/(slow|timeout|timing out|error|not refreshing|missing|broken|down|bug|points not)/.test(s)) return "performance";
  return "general";
}

const BODY: Record<Topic, string> = {
  access:
    "I can see the sign-in loop started right after your identity provider's certificate rotation. I've refreshed the SAML metadata on our side and invalidated the stale sessions, so your users can sign in again now. If anyone is still blocked, ask them to clear cookies for your Veridian domain and retry.",
  billing:
    "I've reviewed the invoice against your contract and purchase order. A corrected copy has been reissued to your billing contact and the original has been voided, so there is nothing further to pay or approve on your side.",
  seats:
    "Thanks for planning ahead. I've prepared a co-termed order so the new seats align with your current renewal date and are pro-rated for the remaining term. Your account owner will send it over for signature today, and the seats activate the moment it's signed.",
  data:
    "Your export has been scoped to the records and date range in your request and is being generated with full audit metadata. You'll receive a secure, expiring download link within the hour, and the request is logged in your Trust & Governance audit trail.",
  performance:
    "Our telemetry confirms what you're seeing, and engineering has identified the cause. A fix is rolling out now. I'll monitor your workspace and confirm here once everything has fully recovered.",
  general:
    "Thanks for reaching out. I've reviewed your account history and the details of this request, and I've routed it to the right specialist with full context so you won't need to repeat yourself.",
};

/** A context-aware reply draft for the Tier-1 Support Agent. */
export function draftReply(ticket: Ticket, data: Pick<WorkspaceData, "deals" | "invoices" | "agents">) {
  // Only personal mailboxes (first.last@) yield a name; role mailboxes like ops@ or billing@ do not.
  const local = data.deals
    .map((d) => (d.account_name === ticket.account_name ? d.contact_email?.split("@")[0] : undefined))
    .find((l) => l && /^[a-z]+[._-][a-z]+$/i.test(l));
  const firstName = local?.split(/[._-]/)[0];
  const greeting = firstName ? `Hi ${firstName.charAt(0).toUpperCase()}${firstName.slice(1)},` : `Hi ${ticket.account_name} team,`;
  const agent = data.agents.find((a) => a.role_type === "Tier-1 Support Agent");

  const overdue = data.invoices.filter((i) => i.account_name === ticket.account_name && i.status === "Overdue");
  const topic = topicOf(ticket.subject);
  const extras: string[] = [];
  if (ticket.priority === "Critical") extras.push("Given the impact, I've also opened a priority bridge with our on-call engineer.");
  if (overdue.length && topic === "billing") {
    extras.push(`I also noticed ${overdue.map((i) => i.invoice_number).join(", ")} is past due; reply here if you'd like it re-sent.`);
  }

  return [
    greeting,
    "",
    `Thanks for contacting us about "${ticket.subject}" (${ticket.ticket_number}). ${BODY[topic]}`,
    ...(extras.length ? ["", extras.join(" ")] : []),
    "",
    "Best regards,",
    `${agent?.name ?? "Atlas"} · Veridian Tier-1 Support Agent`,
  ].join("\n");
}

export type CopilotAnswer = { text: string; bullets?: string[] };

const openDeals = (deals: Deal[]) => deals.filter((d) => (OPEN_STAGES as readonly string[]).includes(d.stage));

/** Answers natural-language questions from live workspace data using intent rules. */
export function copilotAnswer(question: string, data: WorkspaceData, agent?: Agent | null): CopilotAnswer {
  const q = question.toLowerCase();
  const persona = agent ? `${agent.name} (${agent.role_type}): ` : "";
  const accounts = Array.from(new Set([...data.deals, ...data.tickets, ...data.invoices].map((r) => r.account_name)));
  const account = accounts.find((a) => q.includes(a.toLowerCase()) || q.includes(a.split(" ")[0].toLowerCase()));

  if (account) {
    const deals = data.deals.filter((d) => d.account_name === account);
    const tickets = data.tickets.filter((t) => t.account_name === account && t.status !== "Resolved");
    const invoices = data.invoices.filter((i) => i.account_name === account);
    const won = deals.filter((d) => d.stage === "Closed Won").reduce((s, d) => s + d.amount, 0);
    const open = openDeals(deals);
    const outstanding = invoices.filter((i) => i.status === "Sent" || i.status === "Overdue").reduce((s, i) => s + i.amount, 0);
    const risk = tickets.some((t) => t.priority === "Critical" || t.priority === "High") || invoices.some((i) => i.status === "Overdue");
    return {
      text: `${persona}Here's the 360 view of ${account}. ${risk ? "Health: at risk — there are escalations or overdue payments to address." : "Health: good — no escalations or overdue payments."}`,
      bullets: [
        `Lifetime closed-won revenue: ${money(won)}`,
        `${open.length} open deal${open.length === 1 ? "" : "s"} worth ${money(open.reduce((s, d) => s + d.amount, 0))}${open[0] ? ` (largest: ${open[0].title}, ${open[0].ai_win_probability}% win probability)` : ""}`,
        `${tickets.length} open ticket${tickets.length === 1 ? "" : "s"}${tickets[0] ? ` — most recent: ${tickets[0].ticket_number} "${tickets[0].subject}" (${tickets[0].priority})` : ""}`,
        `Outstanding invoices: ${money(outstanding)}${invoices.some((i) => i.status === "Overdue") ? " — includes overdue balances" : ""}`,
      ],
    };
  }

  if (/(overdue|collect|outstanding|unpaid|invoice|cash|receivable)/.test(q)) {
    const overdue = data.invoices.filter((i) => i.status === "Overdue");
    const sent = data.invoices.filter((i) => i.status === "Sent");
    const total = [...overdue, ...sent].reduce((s, i) => s + i.amount, 0);
    return {
      text: `${persona}You have ${money(total)} outstanding across ${overdue.length + sent.length} invoices, of which ${money(overdue.reduce((s, i) => s + i.amount, 0))} is overdue.`,
      bullets: overdue.length
        ? overdue.map((i) => `${i.invoice_number} · ${i.account_name} · ${money(i.amount)} (due ${i.due_date})`)
        : ["No overdue invoices — collections are current."],
    };
  }

  if (/(ticket|support|sla|critical|escalat|queue|service)/.test(q)) {
    const open = data.tickets.filter((t) => t.status !== "Resolved");
    const breaching = open.filter((t) => slaRemaining(t.created_at, t.priority) < 0);
    const critical = open.filter((t) => t.priority === "Critical" || t.priority === "High");
    return {
      text: `${persona}${open.length} tickets are open; ${breaching.length} have breached first-response SLA and ${critical.length} are High or Critical.`,
      bullets: critical.slice(0, 5).map((t) => `${t.ticket_number} · ${t.account_name} · ${t.subject} (${t.priority}, ${t.status})`),
    };
  }

  if (/(risk|slip|stuck|attention|churn)/.test(q)) {
    const risky = openDeals(data.deals)
      .filter((d) => d.ai_win_probability < 50 || data.tickets.some((t) => t.account_name === d.account_name && t.priority === "Critical" && t.status !== "Resolved"))
      .sort((a, b) => b.amount - a.amount);
    return {
      text: `${persona}${risky.length} open deals need attention, weighted by size and live service signals.`,
      bullets: risky.slice(0, 5).map((d) => `${d.title} · ${d.account_name} · ${money(d.amount)} · ${d.ai_win_probability}% win probability (${d.stage})`),
    };
  }

  if (/(forecast|weighted|commit|quarter|predict)/.test(q)) {
    const open = openDeals(data.deals);
    const weighted = open.reduce((s, d) => s + (d.amount * d.ai_win_probability) / 100, 0);
    const commit = open.filter((d) => d.ai_win_probability >= 65).reduce((s, d) => s + d.amount, 0);
    return {
      text: `${persona}Weighted forecast is ${money(Math.round(weighted))} from ${open.length} open deals. Commit (≥65% probability) is ${money(commit)}.`,
      bullets: open
        .sort((a, b) => b.ai_win_probability - a.ai_win_probability)
        .slice(0, 4)
        .map((d) => `${d.title} — ${d.ai_win_probability}% × ${moneyCompact(d.amount)}`),
    };
  }

  if (/(agent|automation|workflow|flow|autonom)/.test(q)) {
    const active = data.agents.filter((a) => a.status === "Active");
    const rules = data.automations.filter((a) => a.is_active);
    return {
      text: `${persona}${active.length} of ${data.agents.length} agents are active and ${rules.length} automations are live, with ${data.automations.reduce((s, a) => s + a.runs_count, 0)} total runs.`,
      bullets: data.agents.map((a) => `${a.name} · ${a.role_type} · ${a.status} · ${a.tasks_completed.toLocaleString("en-US")} tasks at ${a.accuracy_score}% accuracy`),
    };
  }

  if (/(pipeline|deal|sales|revenue|won)/.test(q)) {
    const open = openDeals(data.deals);
    const won = data.deals.filter((d) => d.stage === "Closed Won");
    return {
      text: `${persona}Open pipeline is ${money(open.reduce((s, d) => s + d.amount, 0))} across ${open.length} deals; closed-won revenue is ${money(won.reduce((s, d) => s + d.amount, 0))}.`,
      bullets: (["Discovery", "Proposal", "Negotiation"] as const).map((stage) => {
        const ds = open.filter((d) => d.stage === stage);
        return `${stage}: ${ds.length} deals · ${money(ds.reduce((s, d) => s + d.amount, 0))}`;
      }),
    };
  }

  return {
    text: `${persona}I can answer questions about your live pipeline, forecast, support queue, collections, agents and any account by name.`,
    bullets: ["“What's our weighted forecast?”", "“Which deals are at risk?”", "“Show overdue invoices”", `“Summarize ${accounts[0] ?? "Corvane Systems"}”`],
  };
}
