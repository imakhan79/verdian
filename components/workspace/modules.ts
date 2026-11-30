import { Bot, ChartNoAxesCombined, Headset, KanbanSquare, ReceiptText, Workflow, type LucideIcon } from "lucide-react";

export const VIEWS = ["overview", "sales", "service", "finance", "flow", "agents"] as const;
export type View = (typeof VIEWS)[number];

export const MODULES: Record<View, { label: string; short: string; description: string; icon: LucideIcon; tint: string }> = {
  overview: { label: "Executive Overview", short: "Overview", description: "BI analytics & live telemetry", icon: ChartNoAxesCombined, tint: "bg-pine text-alabaster" },
  sales: { label: "Sales Pipeline", short: "Sales CRM", description: "Deals, stages & win probability", icon: KanbanSquare, tint: "bg-terracotta text-white" },
  service: { label: "Service Desk", short: "Service", description: "Omnichannel tickets & SLAs", icon: Headset, tint: "bg-emerald-500 text-white" },
  finance: { label: "Finance & Books", short: "Books", description: "Invoices, collections & AR", icon: ReceiptText, tint: "bg-amber-600 text-white" },
  flow: { label: "Flow Builder", short: "Flow", description: "Cross-app automations", icon: Workflow, tint: "bg-violet-600 text-white" },
  agents: { label: "Agent Studio", short: "Agents", description: "Autonomous AI agents", icon: Bot, tint: "bg-obsidian text-alabaster" },
};

export function isView(v: string | null | undefined): v is View {
  return !!v && (VIEWS as readonly string[]).includes(v);
}
