"use server";

import { z } from "zod";
import { COMPANY_SIZES, DEMO_SOURCES, type DemoField, type DemoState } from "@/lib/demo";
import { createClient } from "@/utils/supabase/server";
import { isSupabaseConfigured } from "@/utils/supabase/env";

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "hotmail.com", "outlook.com", "live.com",
  "aol.com", "icloud.com", "me.com", "proton.me", "protonmail.com", "gmx.com", "mail.com", "yandex.com",
]);

const workEmail = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your work email.")
  .max(254, "That email is too long.")
  .pipe(z.email("Enter a valid email address."))
  .refine((v) => !FREE_EMAIL_DOMAINS.has(v.split("@")[1] ?? ""), "Please use your company email address.");

const companyName = z.string().trim().min(2, "Enter your company name.").max(160, "Company name is too long.");

const modalSchema = z.object({
  source: z.literal("hero_modal"),
  full_name: z.string().trim().min(2, "Enter your full name.").max(120, "Name is too long."),
  work_email: workEmail,
  company_name: companyName,
  company_size: z.enum(COMPANY_SIZES, { error: "Select your company size." }),
});

const bannerSchema = z.object({
  source: z.literal("cta_banner"),
  work_email: workEmail,
  company_name: companyName,
});

const schema = z.discriminatedUnion("source", [modalSchema, bannerSchema]);

const FIELDS: DemoField[] = ["full_name", "work_email", "company_name", "company_size"];

function read(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v : undefined;
}

export async function submitDemo(_prev: DemoState, formData: FormData): Promise<DemoState> {
  const values = Object.fromEntries(FIELDS.map((f) => [f, read(formData, f) ?? ""])) as DemoState["values"];

  // Honeypot: real people never see or fill this field. Pretend success so bots learn nothing.
  if (read(formData, "website")) {
    return { status: "success", message: "Thanks — we'll be in touch shortly.", fieldErrors: {}, values: {} };
  }

  const source = read(formData, "source");
  if (!DEMO_SOURCES.includes(source as (typeof DEMO_SOURCES)[number])) {
    return { status: "error", message: "Something went wrong. Please refresh and try again.", fieldErrors: {}, values };
  }

  const parsed = schema.safeParse({
    source,
    full_name: read(formData, "full_name"),
    work_email: read(formData, "work_email"),
    company_name: read(formData, "company_name"),
    company_size: read(formData, "company_size") || undefined,
  });

  if (!parsed.success) {
    const fieldErrors: DemoState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as DemoField;
      if (FIELDS.includes(key) && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors, values };
  }

  if (!isSupabaseConfigured) {
    return {
      status: "error",
      message: "Lead capture isn't connected yet: add your Supabase URL and key to .env.local.",
      fieldErrors: {},
      values,
    };
  }

  const data = parsed.data;
  const row: {
    full_name: string | null;
    work_email: string;
    company_name: string;
    company_size: string | null;
    source: string;
  } = {
    full_name: data.source === "hero_modal" ? data.full_name : null,
    work_email: data.work_email,
    company_name: data.company_name,
    company_size: data.source === "hero_modal" ? data.company_size : null,
    source: data.source,
  };

  const supabase = await createClient();
  // No .select(): the table has no SELECT policy, so a returning insert would be rejected by RLS.
  const { error } = await supabase.from("demo_requests").insert(row);

  if (error) {
    console.error("[submitDemo] insert failed", error.code, error.message);
    return {
      status: "error",
      message: "We couldn't submit your request right now. Please try again in a moment.",
      fieldErrors: {},
      values,
    };
  }

  const firstName = data.source === "hero_modal" ? data.full_name.split(/\s+/)[0] : null;
  return {
    status: "success",
    message: firstName
      ? `Thanks, ${firstName}. A solutions architect will reach out to ${data.work_email} within one business day.`
      : `You're on the list. We'll send your personalised walkthrough to ${data.work_email}.`,
    fieldErrors: {},
    values: {},
  };
}
