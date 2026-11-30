import {
  AudioLines,
  Bot,
  ChartNoAxesCombined,
  GitBranch,
  Headset,
  KanbanSquare,
  MonitorDot,
  PhoneOutgoing,
  ReceiptText,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export const VIEWS = ["wallboard", "calls", "ivr", "dialer", "sales", "service", "finance", "flow", "agents", "overview"] as const;
export type View = (typeof VIEWS)[number];

export const MODULES: Record<View, { label: string; short: string; description: string; icon: LucideIcon; tint: string; group: "Contact Center" | "CRM & Revenue" | "Back-Office & AI" }> = {
  wallboard: { label: "Supervisor Wallboard", short: "Wallboard", description: "Live SLA, ASA, AHT & agent roster", icon: MonitorDot, tint: "bg-pine text-alabaster", group: "Contact Center" },
  calls: { label: "Call Logs & QA", short: "Calls & QA", description: "Recordings, transcripts & AI scorecards", icon: AudioLines, tint: "bg-emerald-600 text-white", group: "Contact Center" },
  ivr: { label: "IVR & Queues", short: "IVR", description: "Visual call flow & omni-channel routing", icon: GitBranch, tint: "bg-teal-700 text-white", group: "Contact Center" },
  dialer: { label: "Power Dialer", short: "Dialer", description: "Outbound campaigns & voicemail drop", icon: PhoneOutgoing, tint: "bg-terracotta text-white", group: "Contact Center" },
  sales: { label: "Sales CRM", short: "Sales CRM", description: "Pipeline, click-to-call & win probability", icon: KanbanSquare, tint: "bg-rose-600 text-white", group: "CRM & Revenue" },
  service: { label: "Omnichannel Desk", short: "Desk", description: "Voice, WhatsApp, chat & email tickets", icon: Headset, tint: "bg-emerald-500 text-white", group: "CRM & Revenue" },
  finance: { label: "Veridian Books", short: "Books", description: "Invoices, payment links & AR", icon: ReceiptText, tint: "bg-amber-600 text-white", group: "CRM & Revenue" },
  flow: { label: "Cross-App Flow", short: "Flow", description: "Voice + CRM + Books automations", icon: Workflow, tint: "bg-violet-600 text-white", group: "Back-Office & AI" },
  agents: { label: "Agent Studio", short: "AI Agents", description: "Autonomous AI agents", icon: Bot, tint: "bg-obsidian text-alabaster", group: "Back-Office & AI" },
  overview: { label: "Executive BI", short: "BI", description: "Revenue, service & finance telemetry", icon: ChartNoAxesCombined, tint: "bg-stone text-ink", group: "Back-Office & AI" },
};

export function isView(v: string | null | undefined): v is View {
  return !!v && (VIEWS as readonly string[]).includes(v);
}
