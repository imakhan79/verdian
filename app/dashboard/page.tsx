import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Bot,
  CircleCheck,
  Clock3,
  Globe2,
  LogOut,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { VeridianLogo } from "@/components/landing/VeridianLogo";
import { getUser } from "@/utils/supabase/server";
import { signOut } from "../login/actions";

export const metadata: Metadata = { title: "Workspace Dashboard" };

const KPIS = [
  { label: "Annual recurring revenue", value: "$128.4M", delta: "+18.6%", up: true, icon: TrendingUp },
  { label: "Open pipeline", value: "$45.1M", delta: "+9.2%", up: true, icon: Activity },
  { label: "Net revenue retention", value: "124%", delta: "+3 pts", up: true, icon: Users },
  { label: "Avg. deal cycle", value: "41 days", delta: "-42%", up: true, icon: Clock3 },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const REVENUE = [7.8, 8.1, 8.6, 8.4, 9.1, 9.6, 9.9, 10.4, 10.2, 10.9, 11.4, 11.9];
const TARGET = [8, 8.3, 8.6, 8.9, 9.2, 9.5, 9.8, 10.1, 10.4, 10.7, 11, 11.3];

const STAGES = [
  { label: "Qualified", deals: 412, value: 18.4 },
  { label: "Solutioning", deals: 268, value: 12.9 },
  { label: "Proposal", deals: 141, value: 8.2 },
  { label: "Commit", deals: 77, value: 5.6 },
];

const AGENTS = [
  { name: "Forecast Agent", scope: "Revenue Core", actions: 1284, success: 99.1, status: "Running" },
  { name: "Renewal Agent", scope: "Revenue Core", actions: 642, success: 97.4, status: "Running" },
  { name: "Service Agent", scope: "Service Desk AI", actions: 8910, success: 94.8, status: "Running" },
  { name: "Data Steward", scope: "Data Fabric", actions: 311, success: 100, status: "Idle" },
  { name: "Quote Agent", scope: "Commerce Engine", actions: 527, success: 96.2, status: "Awaiting approval" },
];

const REGIONS = [
  { name: "North America", share: 46 },
  { name: "EMEA", share: 31 },
  { name: "APAC", share: 17 },
  { name: "LATAM", share: 6 },
];

function chart(series: number[], w: number, h: number, min: number, max: number) {
  return series
    .map((v, i) => `${i ? "L" : "M"}${((i / (series.length - 1)) * w).toFixed(1)},${(h - ((v - min) / (max - min)) * h).toFixed(1)}`)
    .join(" ");
}

export default async function DashboardPage() {
  const user = await getUser();
  if (!user) redirect("/login?next=/dashboard");

  const email = user.email ?? "you";
  const isDemo = user.app_metadata?.demo === true;
  const firstName = isDemo ? "there" : email.split("@")[0].split(/[._-]/)[0];
  const displayName = isDemo ? firstName : firstName.charAt(0).toUpperCase() + firstName.slice(1);

  const W = 640;
  const H = 200;
  const revenueLine = chart(REVENUE, W, H, 7, 12.5);
  const targetLine = chart(TARGET, W, H, 7, 12.5);
  const maxStage = Math.max(...STAGES.map((s) => s.value));

  return (
    <div className="min-h-screen bg-alabaster">
      <header className="sticky top-0 z-40 border-b border-stone bg-white/85 backdrop-blur-xl">
        <div className="container-page flex h-16 items-center gap-6">
          <Link href="/" aria-label="Veridian home">
            <VeridianLogo />
          </Link>
          <nav className="hidden items-center gap-1 text-sm font-medium md:flex" aria-label="Workspace">
            {["Overview", "Pipeline", "Agents", "Data", "Governance"].map((n, i) => (
              <span key={n} className={`rounded-lg px-3 py-2 ${i === 0 ? "bg-pine-50 text-pine" : "text-ink-muted"}`} aria-current={i === 0 ? "page" : undefined}>
                {n}
              </span>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span className="relative flex size-9 items-center justify-center rounded-lg text-ink-muted" aria-label="3 notifications">
              <Bell className="size-[18px]" aria-hidden />
              <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-terracotta" />
            </span>
            <span className="hidden max-w-[220px] truncate text-sm text-ink-muted sm:block">{email}</span>
            <form action={signOut}>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-brand border border-stone bg-white px-3 text-sm font-semibold text-ink transition-colors hover:border-pine hover:text-pine"
              >
                <LogOut className="size-4" aria-hidden /> Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="container-page py-10">
        {isDemo && (
          <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-terracotta/25 bg-terracotta-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-sm text-terracotta-hover">
              <Sparkles className="size-4 shrink-0" aria-hidden />
              <span>
                <strong>You&apos;re in the shared demo workspace.</strong> Everything here is sample data.
              </span>
            </p>
            <Link
              href="/#get-started"
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-brand bg-terracotta px-4 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover"
            >
              Get a workspace for your team
            </Link>
          </div>
        )}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-terracotta-hover">Enterprise overview</p>
            <h1 className="mt-2 display text-3xl text-ink sm:text-4xl">Good to see you, {displayName}.</h1>
            <p className="mt-2 text-ink-muted">Here&apos;s how your revenue engine is performing this fiscal year.</p>
          </div>
          <span className="inline-flex items-center gap-2 self-start rounded-full border border-stone bg-white px-3 py-1.5 text-xs font-medium text-ink-muted sm:self-auto">
            <Sparkles className="size-3.5 text-terracotta" aria-hidden />
            Sample workspace data
          </span>
        </div>

        <section aria-label="Key metrics" className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {KPIS.map((k) => (
            <div key={k.label} className="rounded-2xl border border-stone bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-ink-muted">{k.label}</p>
                <span className="flex size-8 items-center justify-center rounded-lg bg-pine-50 text-pine">
                  <k.icon className="size-4" aria-hidden />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-ink">{k.value}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-pine">
                {k.delta.startsWith("-") ? <ArrowDownRight className="size-3.5" aria-hidden /> : <ArrowUpRight className="size-3.5" aria-hidden />}
                {k.delta} vs last year
              </p>
            </div>
          ))}
        </section>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <section className="rounded-2xl border border-stone bg-white p-6 lg:col-span-2" aria-labelledby="rev-title">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="rev-title" className="font-semibold text-ink">Monthly recurring revenue</h2>
                <p className="text-sm text-ink-muted">$M, actual vs. plan</p>
              </div>
              <div className="flex items-center gap-4 text-xs text-ink-muted">
                <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 rounded bg-pine" /> Actual</span>
                <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 rounded border-t-2 border-dashed border-terracotta" /> Plan</span>
              </div>
            </div>
            <svg viewBox={`0 0 ${W} ${H + 24}`} className="mt-6 h-auto w-full" role="img" aria-label="Revenue rose from $7.8M in January to $11.9M in December, ahead of plan since July">
              <defs>
                <linearGradient id="rev-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#0B3B2D" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#0B3B2D" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                <line key={t} x1="0" x2={W} y1={H * t} y2={H * t} stroke="#E2E0D8" strokeWidth="1" />
              ))}
              <path d={`${revenueLine} L${W},${H} L0,${H} Z`} fill="url(#rev-fill)" />
              <path d={targetLine} fill="none" stroke="#E05A36" strokeWidth="2" strokeDasharray="5 5" />
              <path d={revenueLine} fill="none" stroke="#0B3B2D" strokeWidth="2.5" strokeLinejoin="round" />
              {MONTHS.map((m, i) => (
                <text key={m} x={(i / (MONTHS.length - 1)) * W} y={H + 18} textAnchor={i === 0 ? "start" : i === MONTHS.length - 1 ? "end" : "middle"} className="fill-ink-subtle text-[11px]">
                  {m}
                </text>
              ))}
            </svg>
          </section>

          <section className="rounded-2xl border border-stone bg-white p-6" aria-labelledby="stage-title">
            <h2 id="stage-title" className="font-semibold text-ink">Pipeline by stage</h2>
            <p className="text-sm text-ink-muted">898 open opportunities</p>
            <ul className="mt-6 space-y-5">
              {STAGES.map((s) => (
                <li key={s.label}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium text-ink">{s.label}</span>
                    <span className="text-ink-muted tabular-nums">
                      <span className="font-semibold text-ink">${s.value}M</span> · {s.deals} deals
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-alabaster">
                    <div className="h-full rounded-full bg-pine" style={{ width: `${(s.value / maxStage) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-brand bg-terracotta-50 p-3 text-sm text-terracotta-hover">
              <strong>3 commit deals</strong> flagged at risk by the Forecast Agent.
            </div>
          </section>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <section className="overflow-hidden rounded-2xl border border-stone bg-white lg:col-span-2" aria-labelledby="agents-title">
            <div className="flex items-center justify-between p-6 pb-4">
              <div>
                <h2 id="agents-title" className="flex items-center gap-2 font-semibold text-ink">
                  <Bot className="size-4 text-pine" aria-hidden /> Autonomous agents
                </h2>
                <p className="text-sm text-ink-muted">Last 24 hours</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-y border-stone bg-alabaster/60 text-left text-xs text-ink-muted">
                    <th className="px-6 py-2.5 font-medium">Agent</th>
                    <th className="px-3 py-2.5 font-medium">Module</th>
                    <th className="px-3 py-2.5 text-right font-medium">Actions</th>
                    <th className="px-3 py-2.5 text-right font-medium">Success</th>
                    <th className="px-6 py-2.5 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {AGENTS.map((a) => (
                    <tr key={a.name} className="border-b border-stone/60 last:border-0">
                      <td className="px-6 py-3 font-semibold text-ink">{a.name}</td>
                      <td className="px-3 py-3 text-ink-muted">{a.scope}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{a.actions.toLocaleString("en-US")}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{a.success}%</td>
                      <td className="px-6 py-3 text-right">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
                            a.status === "Running"
                              ? "bg-pine-50 text-pine"
                              : a.status === "Idle"
                                ? "bg-alabaster text-ink-muted"
                                : "bg-terracotta-50 text-terracotta-hover"
                          }`}
                        >
                          {a.status === "Running" && <span className="size-1.5 rounded-full bg-pine" />}
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid gap-4">
            <section className="rounded-2xl border border-stone bg-white p-6" aria-labelledby="region-title">
              <h2 id="region-title" className="flex items-center gap-2 font-semibold text-ink">
                <Globe2 className="size-4 text-pine" aria-hidden /> Revenue by region
              </h2>
              <div className="mt-4 flex h-3 overflow-hidden rounded-full">
                {REGIONS.map((r, i) => (
                  <div key={r.name} style={{ width: `${r.share}%`, opacity: 1 - i * 0.22 }} className="bg-pine first:rounded-l-full last:rounded-r-full" />
                ))}
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                {REGIONS.map((r) => (
                  <li key={r.name} className="flex justify-between">
                    <span className="text-ink-muted">{r.name}</span>
                    <span className="font-semibold text-ink tabular-nums">{r.share}%</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="rounded-2xl bg-pine p-6 text-alabaster" aria-labelledby="trust-title">
              <h2 id="trust-title" className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="size-4" aria-hidden /> Governance
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-alabaster/80">
                {["All agent actions audited", "0 policy violations this week", "Keys rotated 2 days ago"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <CircleCheck className="size-4 text-terracotta" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
