import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Bot, ShieldCheck, TrendingUp } from "lucide-react";
import { VeridianLogo } from "@/components/landing/VeridianLogo";
import { getUser } from "@/utils/supabase/server";
import { isSupabaseConfigured } from "@/utils/supabase/env";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; mode?: string }> }) {
  const { next, error, mode } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";

  if (await getUser()) redirect(safeNext);

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Veridian home">
            <VeridianLogo />
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden /> Back to site
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <LoginForm
            next={safeNext}
            initialMode={mode === "signup" || mode === "magic" ? mode : "signin"}
            configured={isSupabaseConfigured}
            confirmError={error === "confirm"}
            demoError={error === "demo"}
          />
        </div>

        <p className="text-center text-xs text-ink-subtle">Protected by enterprise SSO, MFA and anomaly detection.</p>
      </div>

      <aside className="relative hidden overflow-hidden bg-pine p-12 text-alabaster lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="bg-grid absolute inset-0 opacity-15 invert" />
        <div aria-hidden className="absolute -right-32 -bottom-32 size-[30rem] rounded-full bg-terracotta/25 blur-3xl" />
        <div className="relative">
          <p className="eyebrow text-terracotta-50/80">Veridian One Workspace</p>
          <p className="mt-4 max-w-md display text-4xl leading-tight">Every app and every agent, one sign-in away.</p>
        </div>
        <ul className="relative space-y-4">
          {[
            { icon: TrendingUp, t: "CRM, service and books together", d: "Twelve apps on one customer record" },
            { icon: Bot, t: "Autonomous agents on duty", d: "Drafting replies, chasing invoices, enriching deals" },
            { icon: ShieldCheck, t: "Governed by default", d: "Every action audited and policy-checked" },
          ].map(({ icon: Icon, t, d }) => (
            <li key={t} className="glass flex items-center gap-4 rounded-xl border-white/15 bg-white/[0.07] p-4 shadow-none">
              <span className="flex size-10 items-center justify-center rounded-brand bg-white/10">
                <Icon className="size-5" aria-hidden />
              </span>
              <span>
                <span className="block font-semibold">{t}</span>
                <span className="text-sm text-alabaster/65">{d}</span>
              </span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
