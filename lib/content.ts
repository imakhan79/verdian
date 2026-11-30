import {
  BarChart3,
  Bot,
  Briefcase,
  Cpu,
  Database,
  Factory,
  FolderKanban,
  Headset,
  HeartPulse,
  Landmark,
  Megaphone,
  MessagesSquare,
  Puzzle,
  ReceiptText,
  Store,
  TrendingUp,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type AppCategory = "front" | "back" | "ai";

export const CATEGORY_LABEL: Record<AppCategory, string> = {
  front: "Front-Office CRM",
  back: "Back-Office ERP",
  ai: "AI & Data",
};

export type SuiteApp = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: AppCategory;
  icon: LucideIcon;
  /** Tailwind classes for the icon badge. */
  badge: string;
  /** Which workspace module a signed-in user lands in. */
  workspaceView?: "sales" | "service" | "finance" | "flow" | "agents" | "overview";
};

export const APPS: SuiteApp[] = [
  { slug: "sales-crm", name: "Veridian Sales CRM", tagline: "Pipeline, CPQ & Forecasting", description: "Kanban pipelines, configure-price-quote and AI forecasting on one customer graph.", category: "front", icon: TrendingUp, badge: "bg-terracotta-50 text-terracotta", workspaceView: "sales" },
  { slug: "service-desk", name: "Service Desk AI", tagline: "Omnichannel Ticketing & SLAs", description: "Email, chat, voice and portal in one queue with SLA timers and AI-drafted replies.", category: "front", icon: Headset, badge: "bg-emerald-50 text-emerald-700", workspaceView: "service" },
  { slug: "marketing-studio", name: "Marketing Studio", tagline: "Journey Builder & Attribution", description: "Design multi-step journeys and see exactly which touches produced pipeline.", category: "front", icon: Megaphone, badge: "bg-rose-100 text-rose-800" },
  { slug: "books", name: "Veridian Books", tagline: "Invoicing, Tax & Subscription Billing", description: "Invoices drafted straight from won deals, automated dunning and real-time AR.", category: "back", icon: ReceiptText, badge: "bg-amber-100 text-amber-800", workspaceView: "finance" },
  { slug: "people-hr", name: "People & HR OS", tagline: "Onboarding, Payroll & Performance", description: "Hire, onboard, pay and grow your team with records that sync to every app.", category: "back", icon: Users, badge: "bg-lime-100 text-lime-800" },
  { slug: "project-pulse", name: "Project Pulse", tagline: "Gantt, Sprints & Resource Allocation", description: "Turn signed deals into delivery plans with capacity-aware resourcing.", category: "back", icon: FolderKanban, badge: "bg-orange-100 text-orange-800" },
  { slug: "data-fabric", name: "Data Fabric 360", tagline: "Zero-Copy Warehouse Federation", description: "Query your warehouse and lakehouse in place — no ETL, no duplicate storage.", category: "ai", icon: Database, badge: "bg-pine-50 text-pine" },
  { slug: "autonomous-agents", name: "Autonomous Agents", tagline: "24/7 Digital Labor & Voice Agents", description: "SDR, support, collections and data-hygiene agents that act with guardrails.", category: "ai", icon: Bot, badge: "bg-amber-100 text-amber-700", workspaceView: "agents" },
  { slug: "flow-automator", name: "Flow Automator", tagline: "No-Code Cross-App Event Triggers", description: "When something happens in one app, act in another — visually, in minutes.", category: "ai", icon: Workflow, badge: "bg-violet-100 text-violet-800", workspaceView: "flow" },
  { slug: "executive-bi", name: "Executive BI", tagline: "Predictive Cohorts & Custom Dashboards", description: "Live KPIs across sales, service and finance with predictive cohort analysis.", category: "back", icon: BarChart3, badge: "bg-stone-200 text-stone-800", workspaceView: "overview" },
  { slug: "deal-rooms", name: "Team Deal Rooms", tagline: "Contextual Messaging inside Records", description: "Every deal, ticket and invoice gets a threaded room with the full record in view.", category: "front", icon: MessagesSquare, badge: "bg-teal-100 text-teal-800" },
  { slug: "marketplace", name: "Extension Marketplace", tagline: "400+ Connectors & Agent Templates", description: "Pre-built connectors, industry data models and agent templates, installed in a click.", category: "ai", icon: Puzzle, badge: "bg-fuchsia-100 text-fuchsia-800" },
];

export type MegaMenu = {
  id: "customer360" | "businessos" | "aidata" | "industries";
  label: string;
  eyebrow: string;
  items: { title: string; tagline: string; icon: LucideIcon; badge: string; href: string }[];
  feature: { eyebrow: string; title: string; body: string; href: string; cta: string };
};

const appItem = (slug: string) => {
  const a = APPS.find((x) => x.slug === slug)!;
  return { title: a.name, tagline: a.tagline, icon: a.icon, badge: a.badge, href: "#suite" };
};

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
    slug: "financial-services",
    label: "Financial Services",
    short: "Banking, wealth & insurance",
    icon: Landmark,
    headline: "Onboard clients in hours with every control documented.",
    body: "Automate KYC reviews, relationship planning and claims triage while every agent decision is written to an immutable audit trail.",
    compliance: ["SOC 2", "ISO 27001", "GDPR", "PCI DSS"],
    kpis: [
      { value: "71%", label: "faster client onboarding" },
      { value: "100%", label: "of agent decisions audit-traced" },
      { value: "−38%", label: "cost per KYC review" },
    ],
    workflow: { trigger: "New commercial account opened", steps: ["Agent extracts entity data from 40+ document types", "Federated sanctions & KYC screening", "Risk officer approves only above threshold"], outcome: "Account live and first invoice scheduled in Books" },
  },
  {
    slug: "healthcare",
    label: "Healthcare",
    short: "Providers, payers & life sciences",
    icon: HeartPulse,
    headline: "Coordinate care and commercial teams on one consent-aware record.",
    body: "Unify patient services, payer relations and field teams with permission-aware data access, so every interaction respects the consent behind it.",
    compliance: ["HIPAA", "SOC 2", "GDPR", "ISO 27001"],
    kpis: [
      { value: "38%", label: "fewer patient-service escalations" },
      { value: "90s", label: "benefits verification" },
      { value: "4.8/5", label: "patient CSAT" },
    ],
    workflow: { trigger: "Patient support case opened", steps: ["Benefits verified against payer in 90 seconds", "Agent confirms consent scope before outreach", "Nurse navigator gets a one-page summary"], outcome: "Case resolved inside SLA with full HIPAA audit" },
  },
  {
    slug: "saas",
    label: "SaaS & Technology",
    short: "Software, platforms & IT services",
    icon: Cpu,
    headline: "Scale product-led and sales-led growth without adding headcount.",
    body: "Score usage signals, route expansion opportunities and automate renewals so revenue teams focus where a human conversation matters.",
    compliance: ["SOC 2", "ISO 27001", "GDPR", "ISO 42001"],
    kpis: [
      { value: "42%", label: "faster deal cycles" },
      { value: "124%", label: "net revenue retention" },
      { value: "3.1x", label: "pipeline coverage" },
    ],
    workflow: { trigger: "Workspace crosses 90% seat usage", steps: ["Expansion deal created and routed to owner", "SDR agent drafts a co-termed quote", "Deal Room notified with usage context"], outcome: "Renewal closed and invoice drafted automatically" },
  },
  {
    slug: "manufacturing",
    label: "Manufacturing",
    short: "Industrial, automotive & process",
    icon: Factory,
    headline: "Connect the shop floor to the sales floor in real time.",
    body: "Tie forecasts, dealer networks and field service to live production data so every customer commitment reflects what plants can deliver.",
    compliance: ["ISO 27001", "SOC 2", "GDPR", "TISAX"],
    kpis: [
      { value: "$4.8M", label: "saved annually via predictive service" },
      { value: "−37%", label: "unplanned downtime" },
      { value: "96%", label: "first-time fix rate" },
    ],
    workflow: { trigger: "Vibration drift detected on a customer asset", steps: ["Nearest dealer stock reserved automatically", "Technician scheduled before failure", "Service ticket opened with telemetry attached"], outcome: "Zero downtime and parts invoiced in Books" },
  },
  {
    slug: "retail",
    label: "Retail",
    short: "Omnichannel retail & consumer brands",
    icon: Store,
    headline: "Turn every channel into one continuous customer relationship.",
    body: "Merge storefront, clienteling and loyalty data into living profiles, then let agents personalise offers and resolve orders anywhere.",
    compliance: ["PCI DSS", "SOC 2", "GDPR", "ISO 27001"],
    kpis: [
      { value: "24%", label: "lift in repeat purchases" },
      { value: "−52%", label: "where-is-my-order contacts" },
      { value: "1,400", label: "stores on one profile" },
    ],
    workflow: { trigger: "Split shipment delayed at a regional hub", steps: ["Customer offered pickup or expedited delivery", "Loyalty credit applied within policy", "Ticket auto-resolved with AI reply"], outcome: "Order saved and CSAT protected" },
  },
];

export const MEGA_MENUS: MegaMenu[] = [
  {
    id: "customer360",
    label: "Customer 360",
    eyebrow: "Front office",
    items: ["sales-crm", "service-desk", "marketing-studio", "deal-rooms"].map(appItem).concat([
      { title: "Commerce Engine", tagline: "B2B & B2C storefronts on one catalog", icon: Store, badge: "bg-rose-50 text-rose-700", href: "#suite" },
      { title: "Partner Portal", tagline: "Co-sell with resellers & alliances", icon: Briefcase, badge: "bg-lime-50 text-lime-800", href: "#suite" },
    ]),
    feature: { eyebrow: "Unified record", title: "Every deal, ticket and invoice for an account — on one timeline.", body: "Customer 360 is shared by all twelve apps, so nobody works from a stale copy.", href: "#suite", cta: "Explore Customer 360" },
  },
  {
    id: "businessos",
    label: "Business OS",
    eyebrow: "Back office",
    items: ["books", "people-hr", "project-pulse", "executive-bi"].map(appItem).concat([
      { title: "Cross-App Flow", tagline: "Won deal → invoice → project, automatically", icon: Workflow, badge: "bg-violet-50 text-violet-700", href: "#suite" },
    ]),
    feature: { eyebrow: "Close the loop", title: "Closed Won becomes a draft invoice in Books in under a second.", body: "Front office and back office share one data layer — no sync jobs, no double entry.", href: "#pricing", cta: "See the all-inclusive price" },
  },
  {
    id: "aidata",
    label: "AI & Data",
    eyebrow: "Intelligence layer",
    items: ["autonomous-agents", "data-fabric", "flow-automator", "marketplace"].map(appItem),
    feature: { eyebrow: "2026 release", title: "Autonomous agents that plan, act and verify across every app.", body: "Agent Studio, Co-Pilot and a 400+ template marketplace — governed from one control plane.", href: "#suite", cta: "Meet the agents" },
  },
  {
    id: "industries",
    label: "Industries",
    eyebrow: "Built for regulated industries",
    items: INDUSTRIES.map((i) => ({ title: i.label, tagline: i.short, icon: i.icon, badge: "bg-pine-50 text-pine", href: "#industries" })),
    feature: { eyebrow: "Industry benchmark", title: "71% faster client onboarding in financial services.", body: "Pre-built data models, compliance controls and agent playbooks — live in weeks.", href: "#industries", cta: "Explore industries" },
  },
];

export const SITE_SEARCH: { label: string; href: string; group: string }[] = [
  ...APPS.map((a) => ({ label: a.name, href: "#suite", group: "Apps" })),
  ...INDUSTRIES.map((i) => ({ label: i.label, href: "#industries", group: "Industries" })),
  { label: "Pricing calculator", href: "#pricing", group: "Pricing" },
  { label: "Customer stories", href: "#customers", group: "Resources" },
  { label: "Request a live demo", href: "#get-started", group: "Get started" },
  { label: "Sign in", href: "/login", group: "Account" },
];
