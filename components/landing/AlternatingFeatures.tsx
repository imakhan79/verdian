import {
  ArrowRight,
  Bot,
  Check,
  CircleCheck,
  Database,
  FileCheck,
  Fingerprint,
  KeyRound,
  Layers,
  Lock,
  Server,
  ShieldCheck,
  UserCheck,
  Warehouse,
} from "lucide-react";

type Feature = {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  bullets: string[];
  stat: { value: string; label: string };
  visual: React.ReactNode;
};

const FEATURES: Feature[] = [
  {
    id: "autonomous-execution",
    eyebrow: "Autonomous Execution",
    title: "Autonomous execution at scale.",
    body:
      "Veridian agents don't just suggest — they plan, act and verify across every module, inside the guardrails you define. Humans step in only where judgement matters.",
    bullets: [
      "Multi-step plans with checkpoints, rollbacks and approval gates",
      "Grounded in your live customer graph, never stale exports",
      "Every action attributed, explained and reversible",
      "Deploy prebuilt agents or compose your own in Workflow Studio",
    ],
    stat: { value: "68%", label: "of tier-1 revenue tasks completed autonomously" },
    visual: <AgentRunVisual />,
  },
  {
    id: "data-federation",
    eyebrow: "Data Fabric",
    title: "Zero-copy data federation.",
    body:
      "Query your warehouse, lakehouse and operational systems in place. Veridian's semantic layer gives every team — and every agent — the same governed definitions without moving a byte.",
    bullets: [
      "Live connectors for leading warehouses, lakehouses and ERPs",
      "One semantic layer for metrics, entities and identity resolution",
      "Column-level lineage from source table to agent decision",
      "Eliminate nightly ETL jobs and duplicated storage costs",
    ],
    stat: { value: "0 copies", label: "of source data replicated into Veridian" },
    visual: <FederationVisual />,
  },
  {
    id: "security",
    eyebrow: "Trust & Governance",
    title: "Enterprise-grade security & compliance.",
    body:
      "Built for the most regulated industries on earth. Encryption, residency, access policy and AI guardrails are enforced at the platform layer — not bolted on afterwards.",
    bullets: [
      "Customer-managed keys with regional data residency",
      "Field-level security and attribute-based access control",
      "Prompt, output and tool-use policies for every AI agent",
      "Immutable, exportable audit trails for regulators",
    ],
    stat: { value: "40+", label: "global certifications and attestations" },
    visual: <SecurityVisual />,
  },
];

export function AlternatingFeatures() {
  return (
    <section aria-label="Platform capabilities" className="bg-white">
      {FEATURES.map((f, i) => {
        const reversed = i % 2 === 1;
        return (
          <div key={f.id} id={f.id} className={`scroll-mt-20 ${i > 0 ? "border-t border-stone" : ""}`}>
            <div className="container-page grid items-center gap-12 py-20 lg:grid-cols-12 lg:gap-16 lg:py-28">
              <div className={`lg:col-span-6 ${reversed ? "lg:order-2" : ""}`}>{f.visual}</div>
              <div className={`lg:col-span-6 ${reversed ? "lg:order-1" : ""}`}>
                <p className="eyebrow text-terracotta-hover">{f.eyebrow}</p>
                <h2 className="mt-4 display text-4xl leading-[1.08] text-ink sm:text-[2.6rem]">{f.title}</h2>
                <p className="mt-5 text-lg leading-relaxed text-ink-muted">{f.body}</p>
                <ul className="mt-8 space-y-3.5">
                  {f.bullets.map((b) => (
                    <li key={b} className="flex gap-3 text-[15px] text-ink">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-pine text-alabaster">
                        <Check className="size-3" strokeWidth={3} aria-hidden />
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>
                <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-stone pt-8">
                  <div>
                    <p className="display text-3xl text-pine">{f.stat.value}</p>
                    <p className="mt-1 max-w-[220px] text-sm text-ink-muted">{f.stat.label}</p>
                  </div>
                  <a
                    href="#get-started"
                    className="group ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-terracotta"
                  >
                    See it in action
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </a>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}

function VisualFrame({ children, tone = "light" }: { children: React.ReactNode; tone?: "light" | "pine" }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-6 sm:p-8 ${
        tone === "pine" ? "border-pine bg-pine" : "border-stone bg-alabaster"
      }`}
    >
      <div aria-hidden className={`bg-grid absolute inset-0 ${tone === "pine" ? "opacity-20" : "opacity-70"}`} />
      <div className="relative">{children}</div>
    </div>
  );
}

function AgentRunVisual() {
  const steps = [
    { t: "Detected renewal risk", d: "Usage down 31% · champion left the company", state: "done" },
    { t: "Built recovery plan", d: "3 actions · confidence 0.87", state: "done" },
    { t: "Drafted exec outreach", d: "Personalised from 14 recent interactions", state: "done" },
    { t: "Awaiting approval", d: "Discount exceeds 10% policy threshold", state: "gate" },
  ] as const;
  return (
    <VisualFrame>
      <div className="glass rounded-xl p-5" role="img" aria-label="An agent run timeline with an approval gate">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-brand bg-pine text-alabaster">
              <Bot className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Renewal Agent</p>
              <p className="text-xs text-ink-muted">Run #20418 · Corvane Systems</p>
            </div>
          </div>
          <span className="rounded-full bg-terracotta-50 px-2.5 py-1 text-[11px] font-semibold text-terracotta-hover">Human-in-loop</span>
        </div>
        <ol className="mt-6 space-y-0">
          {steps.map((s, i) => (
            <li key={s.t} className="relative flex gap-4 pb-5 last:pb-0">
              {i < steps.length - 1 && <span aria-hidden className="absolute top-7 bottom-0 left-[13px] w-px bg-stone" />}
              <span
                className={`relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full ${
                  s.state === "done" ? "bg-pine text-alabaster" : "border-2 border-terracotta bg-white text-terracotta"
                }`}
              >
                {s.state === "done" ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <UserCheck className="size-3.5" aria-hidden />}
              </span>
              <div className="min-w-0 flex-1 rounded-lg border border-stone/70 bg-white px-3.5 py-2.5">
                <p className="text-[13px] font-semibold text-ink">{s.t}</p>
                <p className="text-xs text-ink-muted">{s.d}</p>
                {s.state === "gate" && (
                  <div className="mt-3 flex gap-2">
                    <span className="rounded-md bg-pine px-2.5 py-1 text-[11px] font-semibold text-alabaster">Approve</span>
                    <span className="rounded-md border border-stone px-2.5 py-1 text-[11px] font-semibold text-ink-muted">Edit plan</span>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </VisualFrame>
  );
}

function FederationVisual() {
  const sources = [
    { icon: Warehouse, label: "Cloud warehouse", meta: "2.4B rows" },
    { icon: Layers, label: "Lakehouse", meta: "Iceberg tables" },
    { icon: Server, label: "ERP", meta: "Orders · inventory" },
    { icon: Database, label: "Product events", meta: "Streaming" },
  ];
  return (
    <VisualFrame tone="pine">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4" role="img" aria-label="Four data sources federated into the Veridian semantic layer without copying">
        <ul className="space-y-3">
          {sources.map((s) => (
            <li key={s.label} className="flex items-center gap-2.5 rounded-lg border border-white/15 bg-white/[0.07] px-3 py-2.5 text-alabaster backdrop-blur">
              <s.icon className="size-4 shrink-0 text-terracotta" aria-hidden />
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] font-semibold">{s.label}</span>
                <span className="block truncate text-[11px] text-alabaster/55">{s.meta}</span>
              </span>
            </li>
          ))}
        </ul>
        <svg viewBox="0 0 60 220" className="h-56 w-12 sm:w-16" aria-hidden>
          {[27, 82, 138, 193].map((y, i) => (
            <path
              key={y}
              d={`M0 ${y} C 30 ${y}, 30 110, 60 110`}
              fill="none"
              stroke="#F7F6F2"
              strokeOpacity="0.35"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            >
              <animate attributeName="stroke-dashoffset" from="16" to="0" dur={`${1 + i * 0.2}s`} repeatCount="indefinite" />
            </path>
          ))}
        </svg>
        <div className="rounded-xl bg-alabaster p-4 shadow-xl">
          <p className="eyebrow text-[10px] text-ink-subtle">Semantic layer</p>
          <p className="mt-1 font-display text-base font-bold text-pine">Veridian Data Fabric</p>
          <ul className="mt-3 space-y-1.5 text-[11.5px]">
            {[
              ["Customer 360", "unified"],
              ["Net revenue", "metric"],
              ["Churn risk", "model"],
            ].map(([k, v]) => (
              <li key={k} className="flex items-center justify-between rounded-md bg-white px-2 py-1.5">
                <span className="font-medium text-ink">{k}</span>
                <span className="text-ink-subtle">{v}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-pine">
            <CircleCheck className="size-3.5" aria-hidden /> Queried in place · 0 copies
          </p>
        </div>
      </div>
    </VisualFrame>
  );
}

function SecurityVisual() {
  const certs = ["SOC 2 Type II", "ISO 27001", "ISO 42001", "HIPAA", "PCI DSS", "FedRAMP Moderate"];
  const audit = [
    { icon: KeyRound, t: "Key rotated", d: "EU-West CMK · automatic", time: "09:41" },
    { icon: Fingerprint, t: "Access denied", d: "Field SSN masked for Service Agent", time: "09:38" },
    { icon: FileCheck, t: "Policy updated", d: "AI output filter v12 published", time: "09:12" },
  ];
  return (
    <VisualFrame>
      <div className="grid gap-4 sm:grid-cols-2" role="img" aria-label="Compliance certifications and a live security audit log">
        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-pine" aria-hidden />
            <p className="text-sm font-semibold text-ink">Trust posture</p>
          </div>
          <p className="mt-4 display text-4xl text-pine">99.98</p>
          <p className="text-xs text-ink-muted">Control effectiveness score</p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-stone">
            <div className="h-full w-[98%] rounded-full bg-pine" />
          </div>
          <ul className="mt-5 flex flex-wrap gap-1.5">
            {certs.map((c) => (
              <li key={c} className="rounded-md border border-stone bg-white px-2 py-1 text-[10.5px] font-semibold text-ink">
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-2">
            <Lock className="size-5 text-terracotta" aria-hidden />
            <p className="text-sm font-semibold text-ink">Audit stream</p>
          </div>
          <ul className="mt-4 space-y-3">
            {audit.map((a) => (
              <li key={a.t} className="flex gap-3 rounded-lg border border-stone/70 bg-white p-2.5">
                <a.icon className="mt-0.5 size-4 shrink-0 text-pine" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="flex justify-between text-[12px] font-semibold text-ink">
                    {a.t}
                    <span className="font-normal text-ink-subtle tabular-nums">{a.time}</span>
                  </span>
                  <span className="block text-[11px] text-ink-muted">{a.d}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </VisualFrame>
  );
}
