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

export const DEMO_SOURCES = ["hero_modal", "cta_banner"] as const;
export type DemoSource = (typeof DEMO_SOURCES)[number];

export type DemoField = "full_name" | "work_email" | "company_name" | "team_size" | "interested_suite";

export type DemoState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors: Partial<Record<DemoField, string>>;
  /** Echoed back on error so inputs keep their values after the form resets. */
  values: Partial<Record<DemoField, string>>;
};

export const initialDemoState: DemoState = { status: "idle", message: "", fieldErrors: {}, values: {} };
