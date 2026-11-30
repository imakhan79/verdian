export const COMPANY_SIZES = ["1-49", "50-249", "250-999", "1000-4999", "5000+"] as const;
export type CompanySize = (typeof COMPANY_SIZES)[number];

export const DEMO_SOURCES = ["hero_modal", "cta_banner"] as const;
export type DemoSource = (typeof DEMO_SOURCES)[number];

export type DemoField = "full_name" | "work_email" | "company_name" | "company_size";

export type DemoState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors: Partial<Record<DemoField, string>>;
  /** Echoed back on error so inputs keep their values after the form resets. */
  values: Partial<Record<DemoField, string>>;
};

export const initialDemoState: DemoState = { status: "idle", message: "", fieldErrors: {}, values: {} };
