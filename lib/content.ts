import {
  ChartLine,
  Database,
  Factory,
  Handshake,
  Headset,
  HeartPulse,
  Landmark,
  Cpu,
  ShieldCheck,
  ShoppingCart,
  Store,
  TrendingUp,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type Module = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  /** Tailwind classes for the icon badge. */
  badge: string;
};

export const MODULES: Module[] = [
  {
    slug: "revenue-core",
    title: "Revenue Core",
    tagline: "Pipeline, forecasting and deal execution",
    description:
      "Run every account, opportunity and forecast from a single source of revenue truth. Agents keep records current so reps spend their time selling, not typing.",
    icon: TrendingUp,
    badge: "bg-terracotta-50 text-terracotta",
  },
  {
    slug: "service-desk-ai",
    title: "Service Desk AI",
    tagline: "Autonomous case resolution",
    description:
      "Resolve routine cases end to end with grounded AI agents and hand off the rest with full context. Every answer cites the policy or record it came from.",
    icon: Headset,
    badge: "bg-pine-50 text-pine",
  },
  {
    slug: "data-fabric",
    title: "Data Fabric",
    tagline: "Zero-copy federation across sources",
    description:
      "Query warehouses, lakes and operational systems in place without brittle ETL. One semantic layer gives humans and agents the same governed definitions.",
    icon: Database,
    badge: "bg-amber-100 text-amber-800",
  },
  {
    slug: "workflow-studio",
    title: "Workflow Studio",
    tagline: "Visual orchestration for agents and teams",
    description:
      "Compose approvals, automations and agent handoffs on a visual canvas. Versioned, testable and deployable across business units in minutes.",
    icon: Workflow,
    badge: "bg-violet-100 text-violet-800",
  },
  {
    slug: "commerce-engine",
    title: "Commerce Engine",
    tagline: "B2B and B2C storefronts, one catalog",
    description:
      "Launch storefronts, quotes and subscriptions from a unified product catalog. Pricing, inventory and entitlements stay in sync with revenue operations.",
    icon: ShoppingCart,
    badge: "bg-rose-100 text-rose-800",
  },
  {
    slug: "partner-portal",
    title: "Partner Portal",
    tagline: "Co-sell with your channel ecosystem",
    description:
      "Give resellers and alliances a branded workspace for deal registration, enablement and MDF. Partner-sourced revenue shows up in your forecast automatically.",
    icon: Handshake,
    badge: "bg-lime-100 text-lime-800",
  },
  {
    slug: "predictive-analytics",
    title: "Predictive Analytics",
    tagline: "Forecasts and signals you can act on",
    description:
      "Surface churn risk, expansion signals and forecast variance before they hit the quarter. Every prediction is explainable and traceable to its source data.",
    icon: ChartLine,
    badge: "bg-orange-100 text-orange-800",
  },
  {
    slug: "trust-governance",
    title: "Trust & Governance",
    tagline: "Policy, audit and AI guardrails",
    description:
      "Enforce data residency, field-level permissions and AI usage policies from one control plane. Immutable audit trails keep regulators and security teams satisfied.",
    icon: ShieldCheck,
    badge: "bg-stone-200 text-stone-800",
  },
];

export type Industry = {
  slug: string;
  label: string;
  short: string;
  icon: LucideIcon;
  headline: string;
  body: string;
  compliance: string[];
  kpi: { value: string; label: string; context: string };
  solution: { title: string; modules: string[]; steps: { label: string; detail: string }[] };
};

export const INDUSTRIES: Industry[] = [
  {
    slug: "financial-services",
    label: "Financial Services",
    short: "Banking, wealth, insurance and capital markets",
    icon: Landmark,
    headline: "Onboard clients in hours, not weeks — with every control documented.",
    body:
      "Automate KYC reviews, relationship planning and claims triage while Trust & Governance keeps a defensible record of every decision an agent makes.",
    compliance: ["SOC 2 Type II", "PCI DSS", "ISO 27001", "GLBA"],
    kpi: { value: "71%", label: "faster client onboarding", context: "median across tier-1 retail banks" },
    solution: {
      title: "Commercial client onboarding",
      modules: ["Revenue Core", "Workflow Studio", "Trust & Governance"],
      steps: [
        { label: "Document intake", detail: "Agent extracts entity data from 40+ formats" },
        { label: "Sanctions & KYC screening", detail: "Federated checks against 3 watchlists" },
        { label: "Risk officer approval", detail: "Escalated only when score exceeds threshold" },
      ],
    },
  },
  {
    slug: "healthcare",
    label: "Healthcare & Life Sciences",
    short: "Providers, payers, pharma and medtech",
    icon: HeartPulse,
    headline: "Coordinate care and commercial teams on one compliant record.",
    body:
      "Unify patient services, field medical and payer relations with consent-aware data access, so every interaction respects the permissions behind it.",
    compliance: ["HIPAA", "HITRUST CSF", "GxP", "GDPR"],
    kpi: { value: "38%", label: "fewer patient-service escalations", context: "across 120 specialty clinics" },
    solution: {
      title: "Patient support program",
      modules: ["Service Desk AI", "Data Fabric", "Trust & Governance"],
      steps: [
        { label: "Benefits verification", detail: "Payer eligibility checked in under 90 seconds" },
        { label: "Consent validation", detail: "Agent confirms scope before any outreach" },
        { label: "Case manager handoff", detail: "Full history summarised for the nurse navigator" },
      ],
    },
  },
  {
    slug: "manufacturing",
    label: "Global Manufacturing",
    short: "Industrial, automotive and process manufacturing",
    icon: Factory,
    headline: "Connect the shop floor to the sales floor in real time.",
    body:
      "Tie run-rate forecasts, dealer networks and field service to live production data, so commitments to customers reflect what the plant can actually deliver.",
    compliance: ["ISO 27001", "TISAX", "ITAR-ready", "NIST 800-171"],
    kpi: { value: "$4.8M", label: "annual savings from predictive service", context: "for a 22-plant equipment maker" },
    solution: {
      title: "Predictive field service",
      modules: ["Predictive Analytics", "Service Desk AI", "Partner Portal"],
      steps: [
        { label: "Telemetry anomaly", detail: "Vibration drift detected on asset #A-2291" },
        { label: "Parts reservation", detail: "Nearest dealer stock reserved automatically" },
        { label: "Technician dispatch", detail: "Scheduled before the customer notices downtime" },
      ],
    },
  },
  {
    slug: "retail",
    label: "Retail & Commerce",
    short: "Omnichannel retail and consumer brands",
    icon: Store,
    headline: "Turn every channel into one continuous customer relationship.",
    body:
      "Merge storefront, clienteling and loyalty data into living customer profiles, then let agents personalise offers and resolve orders across every touchpoint.",
    compliance: ["PCI DSS", "SOC 2 Type II", "GDPR", "CCPA"],
    kpi: { value: "24%", label: "lift in repeat purchase rate", context: "across 1,400 stores in 9 markets" },
    solution: {
      title: "Unified order resolution",
      modules: ["Commerce Engine", "Service Desk AI", "Data Fabric"],
      steps: [
        { label: "Order exception", detail: "Split shipment delayed at regional hub" },
        { label: "Proactive outreach", detail: "Customer offered pickup or expedited delivery" },
        { label: "Loyalty credit applied", detail: "Within policy, no human approval required" },
      ],
    },
  },
  {
    slug: "technology",
    label: "Technology",
    short: "SaaS, hardware and IT services",
    icon: Cpu,
    headline: "Scale product-led and sales-led motions without adding headcount.",
    body:
      "Score product usage signals, route expansion opportunities and automate renewals, so revenue teams focus on the accounts where a human conversation matters.",
    compliance: ["SOC 2 Type II", "ISO 27001", "ISO 42001", "FedRAMP Moderate"],
    kpi: { value: "42%", label: "faster deal cycles", context: "for enterprise SaaS teams in year one" },
    solution: {
      title: "Usage-led expansion",
      modules: ["Predictive Analytics", "Revenue Core", "Workflow Studio"],
      steps: [
        { label: "Usage threshold crossed", detail: "Workspace hit 92% of seat entitlement" },
        { label: "Expansion opportunity", detail: "Created and routed to the account owner" },
        { label: "Quote drafted", detail: "Agent prepares a co-termed order form for review" },
      ],
    },
  },
];

export const SITE_SEARCH: { label: string; href: string; group: string }[] = [
  ...MODULES.map((m) => ({ label: m.title, href: "#platform", group: "Platform" })),
  ...INDUSTRIES.map((i) => ({ label: i.label, href: "#industries", group: "Industries" })),
  { label: "Customer stories", href: "#customers", group: "Resources" },
  { label: "Autonomous execution", href: "#autonomous-execution", group: "Capabilities" },
  { label: "Zero-copy data federation", href: "#data-federation", group: "Capabilities" },
  { label: "Security & compliance", href: "#security", group: "Capabilities" },
  { label: "Request a live demo", href: "#get-started", group: "Get started" },
  { label: "Sign in", href: "/login", group: "Account" },
];
