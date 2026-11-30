export const TEAM_SIZES = ["1-49", "50-249", "250-999", "1000-4999", "5000+"] as const;
export type TeamSize = (typeof TEAM_SIZES)[number];

export const TEAM_SIZE_LABELS: Record<TeamSize, string> = {
  "1-49": "1–49 employees",
  "50-249": "50–249 employees",
  "250-999": "250–999 employees",
  "1000-4999": "1,000–4,999 employees",
  "5000+": "5,000+ employees",
};

export const SUITES = ["Customer 360", "Business OS", "AI & Data", "Veridian One Suite"] as const;
export type Suite = (typeof SUITES)[number];

export const SEAT_COUNTS = ["10-49", "50-199", "200-499", "500+"] as const;
export type SeatCount = (typeof SEAT_COUNTS)[number];
export const SEAT_COUNT_LABELS: Record<SeatCount, string> = { "10-49": "10–49 agents", "50-199": "50–199 agents", "200-499": "200–499 agents", "500+": "500+ agents" };

export const USE_CASES = ["Inbound Support", "Outbound Sales", "Collections", "Full Contact Center + CRM"] as const;
export type UseCase = (typeof USE_CASES)[number];

export const DEMO_SOURCES = ["hero_modal", "cta_banner"] as const;
export type DemoSource = (typeof DEMO_SOURCES)[number];

export type DemoField = "full_name" | "work_email" | "company_name" | "agent_seat_count" | "primary_use_case";

export type DemoState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors: Partial<Record<DemoField, string>>;
  /** Echoed back on error so inputs keep their values after the form resets. */
  values: Partial<Record<DemoField, string>>;
};

export const initialDemoState: DemoState = { status: "idle", message: "", fieldErrors: {}, values: {} };
