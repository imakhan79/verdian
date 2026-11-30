import {
  AudioLines,
  BarChart3,
  BookOpen,
  Bot,
  Cpu,
  Database,
  GitBranch,
  Headphones,
  Headset,
  HeartPulse,
  KanbanSquare,
  Landmark,
  Megaphone,
  MessageCircle,
  MonitorDot,
  PhoneCall,
  PhoneOutgoing,
  ReceiptText,
  ShoppingBag,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type AppCategory = "voice" | "crm" | "back";

export const CATEGORY_LABEL: Record<AppCategory, string> = {
  voice: "Contact Center & Voice",
  crm: "CRM & Revenue",
  back: "Back-Office & AI",
};

export type View = "wallboard" | "calls" | "ivr" | "dialer" | "sales" | "service" | "finance" | "flow" | "agents" | "overview";

export type SuiteApp = {
  slug: string;
  name: string;
  tagline: string;
  category: AppCategory;
  icon: LucideIcon;
  badge: string;
  /** Workspace module that demonstrates this app in the sandbox. */
  workspaceView?: View;
};

export const APPS: SuiteApp[] = [
  { slug: "voice-ai", name: "Autonomous Voice AI", tagline: "Natural-language inbound/outbound phone agents with warm human handoff", category: "voice", icon: Bot, badge: "bg-amber-100 text-amber-800", workspaceView: "agents" },
  { slug: "softphone", name: "Embedded CTI Softphone", tagline: "Click-to-call, screen-pops, call recording & disposition codes", category: "voice", icon: PhoneCall, badge: "bg-emerald-50 text-emerald-700", workspaceView: "sales" },
  { slug: "ivr", name: "Visual IVR & Omni-Routing", tagline: "Skills-based routing across Voice, WhatsApp, Chat & Email", category: "voice", icon: GitBranch, badge: "bg-teal-50 text-teal-800", workspaceView: "ivr" },
  { slug: "dialer", name: "Power Dialer & Voicemail Drop", tagline: "High-velocity outbound sales & collections campaigns", category: "voice", icon: PhoneOutgoing, badge: "bg-terracotta-50 text-terracotta", workspaceView: "dialer" },
  { slug: "wallboard", name: "Supervisor Wallboard & WFM", tagline: "Real-time agent adherence, Listen/Whisper/Barge monitoring", category: "voice", icon: MonitorDot, badge: "bg-pine-50 text-pine", workspaceView: "wallboard" },
  { slug: "call-intel", name: "Real-Time Call Intelligence", tagline: "Live transcription, sentiment alerts & auto-QA scoring", category: "voice", icon: AudioLines, badge: "bg-violet-100 text-violet-800", workspaceView: "calls" },
  { slug: "crm", name: "Sales CRM & CPQ", tagline: "Kanban pipeline, AI deal scoring & instant quote-to-cash", category: "crm", icon: KanbanSquare, badge: "bg-rose-100 text-rose-800", workspaceView: "sales" },
  { slug: "desk", name: "Omnichannel Service Desk", tagline: "Unified ticketing with SLA timers & AI draft replies", category: "crm", icon: Headset, badge: "bg-emerald-100 text-emerald-800", workspaceView: "service" },
  { slug: "books", name: "Veridian Books", tagline: "Automated invoicing, subscription billing & payment links", category: "back", icon: ReceiptText, badge: "bg-amber-100 text-amber-800", workspaceView: "finance" },
  { slug: "kb", name: "Knowledge Base AI", tagline: "Dynamic battlecards & policy snippets surfaced mid-call", category: "back", icon: BookOpen, badge: "bg-lime-100 text-lime-800", workspaceView: "calls" },
  { slug: "flow", name: "Cross-App Flow Builder", tagline: "No-code triggers linking call outcomes to CRM & billing", category: "back", icon: Workflow, badge: "bg-violet-100 text-violet-800", workspaceView: "flow" },
  { slug: "fabric", name: "Zero-Copy Data Fabric", tagline: "Unified customer profile across every department", category: "back", icon: Database, badge: "bg-stone-200 text-stone-800", workspaceView: "overview" },
];

export type MegaMenu = {
  id: "contactcenter" | "customer360" | "backoffice" | "industries";
  label: string;
  eyebrow: string;
  items: { title: string; tagline: string; icon: LucideIcon; badge: string; href: string }[];
  feature: { eyebrow: string; title: string; body: string; href: string; cta: string };
};

const item = (title: string, tagline: string, icon: LucideIcon, badge: string, href = "#platform") => ({ title, tagline, icon, badge, href });

export type Industry = {
  slug: string;
  label: string;
  short: string;
  icon: LucideIcon;
  headline: string;
  body: string;
  compliance: string[];
  kpis: { value: string; label: string }[];
  workflow: { trigger: string; steps: string[]; outcome: string };
};

export const INDUSTRIES: Industry[] = [
  {
    slug: "bpo",
    label: "High-Volume BPO & Support",
    short: "Outsourcers and support operations at scale",
    icon: Headphones,
    headline: "Run 1,000 seats like 100 — with AI taking the Tier-1 load.",
    body: "Autonomous voice agents resolve routine calls end to end, while skills-based routing, live QA and WFM keep every human seat productive and on-SLA.",
    compliance: ["SOC 2", "ISO 27001", "PCI DSS", "GDPR"],
    kpis: [
      { value: "68%", label: "Tier-1 call deflection" },
      { value: "−41%", label: "average handle time" },
      { value: "94%", label: "service level in peak hours" },
    ],
    workflow: { trigger: "Inbound call: “Where is my order?”", steps: ["AI voice agent authenticates the caller by phone and PIN", "Order status read back from the unified profile", "Warm handoff to a human only if the order is delayed"], outcome: "Resolved in 74 seconds with zero agent time" },
  },
  {
    slug: "financial-services",
    label: "Financial Services",
    short: "Banking, lending, insurance & collections",
    icon: Landmark,
    headline: "Compliant collections and servicing, on every channel.",
    body: "Preview dialing with consent checks, PCI-safe payment links mid-call and an immutable audit trail of every word spoken and every action taken.",
    compliance: ["PCI DSS", "SOC 2", "ISO 27001", "GDPR"],
    kpis: [
      { value: "+32%", label: "promise-to-pay rate" },
      { value: "100%", label: "calls recorded & QA-scored" },
      { value: "0", label: "card numbers spoken to agents" },
    ],
    workflow: { trigger: "Invoice 30 days overdue", steps: ["Collections campaign adds the account to the Preview dialer", "Agent sees balance, history and hardship flags before dialing", "Secure payment link sent by SMS while on the call"], outcome: "Payment captured and invoice marked Paid in Books" },
  },
  {
    slug: "healthcare",
    label: "Healthcare Patient Access",
    short: "Scheduling, benefits & patient support lines",
    icon: HeartPulse,
    headline: "Every patient reaches the right person on the first call.",
    body: "Intent-aware IVR routes scheduling, billing and clinical questions instantly, and agents get a consent-aware patient screen-pop before they say hello.",
    compliance: ["HIPAA", "SOC 2", "GDPR", "ISO 27001"],
    kpis: [
      { value: "−58%", label: "patient hold time" },
      { value: "4.8/5", label: "patient CSAT" },
      { value: "24/7", label: "AI scheduling coverage" },
    ],
    workflow: { trigger: "Patient presses 2 for billing", steps: ["Voice AI verifies identity and explains the statement", "Payment plan offered within policy", "Escalates to a billing specialist if disputed"], outcome: "Statement resolved and audit trail stored for HIPAA" },
  },
  {
    slug: "saas",
    label: "SaaS Revenue Teams",
    short: "SDR, AE, renewals & customer success",
    icon: Cpu,
    headline: "Connect every call to pipeline, renewals and revenue.",
    body: "Power dialer sessions for SDRs, click-to-call from every deal, and call outcomes that update the forecast and send the invoice automatically.",
    compliance: ["SOC 2", "ISO 27001", "GDPR", "ISO 42001"],
    kpis: [
      { value: "3.4x", label: "SDR connect rate" },
      { value: "42%", label: "faster deal cycles" },
      { value: "124%", label: "net revenue retention" },
    ],
    workflow: { trigger: "Call dispositioned “Sale Closed”", steps: ["Deal moved to Closed Won in the CRM", "Invoice generated and sent from Veridian Books", "Customer success onboarding call scheduled"], outcome: "Quote-to-cash in minutes, not days" },
  },
  {
    slug: "retail",
    label: "E-Commerce & Retail",
    short: "D2C brands, marketplaces & omnichannel retail",
    icon: ShoppingBag,
    headline: "Turn WhatsApp, chat and voice into one customer conversation.",
    body: "Customers switch channels freely while agents see one thread — order history, loyalty tier and returns — with AI drafting every reply.",
    compliance: ["PCI DSS", "SOC 2", "GDPR", "CCPA"],
    kpis: [
      { value: "−52%", label: "where-is-my-order contacts" },
      { value: "+24%", label: "repeat purchase rate" },
      { value: "6", label: "channels in one inbox" },
    ],
    workflow: { trigger: "WhatsApp message: “My parcel is late”", steps: ["AI checks carrier status and promised delivery date", "Offers pickup or expedited reshipment", "Loyalty credit applied within policy"], outcome: "Ticket auto-resolved and CSAT protected" },
  },
];

export const MEGA_MENUS: MegaMenu[] = [
  {
    id: "contactcenter",
    label: "Contact Center & Service",
    eyebrow: "Cloud contact center",
    items: [
      item("AI Voice Agents", "Autonomous inbound & outbound phone agents", Bot, "bg-amber-100 text-amber-800"),
      item("Cloud Telephony & Softphone", "Numbers in 100+ countries, CTI in every record", PhoneCall, "bg-emerald-50 text-emerald-700"),
      item("Visual IVR & Queues", "Drag-and-drop call flows, skills-based routing", GitBranch, "bg-teal-50 text-teal-800"),
      item("Outbound Power Dialer", "Power, predictive & preview modes with voicemail drop", PhoneOutgoing, "bg-terracotta-50 text-terracotta"),
      item("Supervisor Wallboard & WFM", "Live SLA, adherence and Listen/Whisper/Barge", MonitorDot, "bg-pine-50 text-pine"),
    ],
    feature: { eyebrow: "2026 release", title: "AI voice agents that resolve 68% of Tier-1 calls.", body: "Natural conversations, real actions in your CRM and billing, warm handoff when a human is needed.", href: "#platform", cta: "Explore the architecture" },
  },
  {
    id: "customer360",
    label: "Customer 360",
    eyebrow: "CRM & engagement",
    items: [
      item("Sales Pipeline & CPQ", "Kanban pipeline, AI deal scoring, quotes", KanbanSquare, "bg-rose-100 text-rose-800"),
      item("Omnichannel Desk", "Voice, WhatsApp, chat & email in one queue", Headset, "bg-emerald-100 text-emerald-800"),
      item("Marketing Journeys", "Campaigns that hand warm leads to the dialer", Megaphone, "bg-fuchsia-100 text-fuchsia-800"),
      item("WhatsApp & SMS Messaging", "Two-way messaging with templates & payment links", MessageCircle, "bg-lime-100 text-lime-800"),
    ],
    feature: { eyebrow: "Screen-pop", title: "Every call opens the caller's deals, tickets and invoices.", body: "One zero-copy customer profile shared by voice, CRM and billing.", href: "#platform", cta: "See Customer 360" },
  },
  {
    id: "backoffice",
    label: "Back-Office OS",
    eyebrow: "Finance, people & automation",
    items: [
      item("Books & Billing", "Invoices, subscriptions & payment links", ReceiptText, "bg-amber-100 text-amber-800"),
      item("People & HR", "Onboarding, scheduling & payroll for agents", Users, "bg-stone-200 text-stone-800"),
      item("Cross-App Flow Studio", "Call outcome → deal → invoice, no code", Workflow, "bg-violet-100 text-violet-800"),
      item("Executive BI", "Revenue, service & contact-center KPIs", BarChart3, "bg-stone-200 text-stone-800"),
    ],
    feature: { eyebrow: "Close the loop", title: "“Sale Closed” on a call sends the invoice automatically.", body: "Front office and back office run on the same data layer — no sync jobs.", href: "#pricing", cta: "Calculate your TCO" },
  },
  {
    id: "industries",
    label: "Industries",
    eyebrow: "Built for regulated, high-volume teams",
    items: INDUSTRIES.map((i) => item(i.label, i.short, i.icon, "bg-pine-50 text-pine", "#industries")),
    feature: { eyebrow: "Benchmark", title: "41% drop in average handle time across BPO customers.", body: "Pre-built IVRs, QA scorecards and AI agents for your sector.", href: "#industries", cta: "Explore industries" },
  },
];

export const SITE_SEARCH: { label: string; href: string; group: string }[] = [
  ...APPS.map((a) => ({ label: a.name, href: "#platform", group: CATEGORY_LABEL[a.category] })),
  ...INDUSTRIES.map((i) => ({ label: i.label, href: "#industries", group: "Industries" })),
  { label: "TCO calculator", href: "#pricing", group: "Pricing" },
  { label: "Customer ROI", href: "#customers", group: "Resources" },
  { label: "Request a live demo", href: "#get-started", group: "Get started" },
  { label: "Sign in", href: "/login", group: "Account" },
];

