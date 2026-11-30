"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Grip, LogOut, Menu, RotateCcw, Search, Sparkles, X } from "lucide-react";
import { resetWorkspace } from "@/app/actions/workspace";
import { signOut } from "@/app/login/actions";
import { VeridianMark } from "@/components/landing/VeridianLogo";
import type { Agent } from "@/lib/workspace/types";
import { AgentStudioView } from "./AgentStudioView";
import { CommandPalette } from "./CommandPalette";
import { CopilotDrawer } from "./CopilotDrawer";
import { Customer360Drawer } from "./Customer360Drawer";
import { ExecutiveOverview } from "./ExecutiveOverview";
import { FinanceBooksView } from "./FinanceBooksView";
import { MODULES, VIEWS, type View } from "./modules";
import { SalesPipelineView } from "./SalesPipelineView";
import { ShellContext } from "./shell-context";
import { ServiceDeskView } from "./ServiceDeskView";
import { Toasts } from "./ui";
import { WorkflowFlowBuilder } from "./WorkflowFlowBuilder";
import { AgentPresenceBar } from "@/components/console/AgentPresenceBar";
import { CallLogsAndQaView } from "@/components/console/CallLogsAndQaView";
import { IvrAndQueueBuilderView } from "@/components/console/IvrAndQueueBuilderView";
import { PersistentSoftphoneDock } from "@/components/console/PersistentSoftphoneDock";
import { PowerDialerView } from "@/components/console/PowerDialerView";
import { SoftphoneProvider } from "@/components/console/SoftphoneProvider";
import { SupervisorWallboardView } from "@/components/console/SupervisorWallboardView";
import { useWorkspace } from "./WorkspaceProvider";

export function WorkspaceShell({ initialView }: { initialView: View }) {
  const { data, email, isDemo, live, run, replaceAll } = useWorkspace();
  const [view, setView] = useState<View>(initialView);
  const [launcher, setLauncher] = useState(false);
  const [palette, setPalette] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [account, setAccount] = useState<string | null>(null);
  const [copilot, setCopilot] = useState<{ open: boolean; agent: Agent | null; prompt?: string; key: number }>({ open: false, agent: null, key: 0 });
  const [resetting, startReset] = useTransition();
  const launcherRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  const go = useCallback((v: View) => {
    setView(v);
    setLauncher(false);
    setMobileNav(false);
    mainRef.current?.scrollTo({ top: 0 });
    const url = new URL(window.location.href);
    url.searchParams.set("app", v);
    window.history.replaceState(null, "", url);
  }, []);

  const openCopilot = useCallback((opts?: { agent?: Agent | null; prompt?: string }) => {
    // The Customer 360 drawer would sit on top of the Co-Pilot, so close it first.
    setAccount(null);
    setCopilot((c) => ({ open: true, agent: opts?.agent ?? null, prompt: opts?.prompt, key: c.key + 1 }));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      }
      // Ctrl/⌘ + . (Ctrl+J is reserved by Chrome for Downloads).
      if ((e.metaKey || e.ctrlKey) && e.key === ".") {
        e.preventDefault();
        setCopilot((c) => ({ ...c, open: !c.open, agent: null, prompt: undefined, key: c.key + 1 }));
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (launcherRef.current && !launcherRef.current.contains(e.target as Node)) setLauncher(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  const badges: Partial<Record<View, number>> = {
    sales: data.deals.filter((d) => d.stage !== "Closed Won" && d.stage !== "Closed Lost").length,
    service: data.tickets.filter((t) => t.status !== "Resolved").length,
    finance: data.invoices.filter((i) => i.status === "Overdue").length,
    flow: data.automations.filter((a) => a.is_active).length,
    agents: data.agents.filter((a) => a.status === "Active").length,
    wallboard: data.queues.reduce((s, q) => s + q.waiting_calls, 0),
    ivr: data.queues.length,
    dialer: data.campaigns.filter((c) => c.status === "Running").length,
  };

  const [confirmReset, setConfirmReset] = useState(false);
  const reset = () => {
    // Two-step: the first click arms the button for 4 seconds, the second wipes and reseeds.
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    setConfirmReset(false);
    startReset(async () => {
      const fresh = await run({ action: resetWorkspace, success: "Sample workspace regenerated." });
      if (fresh) replaceAll(fresh);
    });
  };

  const Current = {
    wallboard: SupervisorWallboardView,
    calls: CallLogsAndQaView,
    ivr: IvrAndQueueBuilderView,
    dialer: PowerDialerView,
    overview: ExecutiveOverview,
    sales: SalesPipelineView,
    service: ServiceDeskView,
    finance: FinanceBooksView,
    flow: WorkflowFlowBuilder,
    agents: AgentStudioView,
  }[view];
  const meta = MODULES[view];

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
        <VeridianMark inverted className="size-7" />
        <span className="font-display text-[1.05rem] font-bold tracking-[-0.02em] text-alabaster">
          Veridian <span className="text-terracotta">One</span>
        </span>
      </div>

      <div className="relative px-3 pt-4" ref={launcherRef}>
        <button
          type="button"
          onClick={() => setLauncher((l) => !l)}
          aria-expanded={launcher}
          className="flex w-full items-center gap-2.5 rounded-brand border border-white/10 bg-white/[0.04] px-3 py-2.5 text-left text-sm text-alabaster/90 transition-colors hover:bg-white/[0.08]"
        >
          <Grip className="size-4 text-terracotta" aria-hidden />
          <span className="flex-1 font-semibold">All apps</span>
        </button>
        {launcher && (
          <div className="absolute top-full left-3 z-50 mt-2 w-[19rem] animate-pop-in rounded-2xl border border-stone bg-white p-3 shadow-2xl">
            <p className="px-1 pb-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-ink-subtle uppercase">Veridian One apps</p>
            <div className="grid grid-cols-3 gap-1">
              {VIEWS.map((v) => {
                const m = MODULES[v];
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => go(v)}
                    className={`flex flex-col items-center gap-2 rounded-xl p-3 text-center transition-colors hover:bg-alabaster ${view === v ? "bg-alabaster" : ""}`}
                  >
                    <span className={`flex size-11 items-center justify-center rounded-xl ${m.tint}`}>
                      <m.icon className="size-5" aria-hidden />
                    </span>
                    <span className="text-[11.5px] leading-tight font-semibold text-ink">{m.short}</span>
                  </button>
                );
              })}
              {[
                { label: "Co-Pilot", onClick: () => { setLauncher(false); openCopilot(); }, icon: Sparkles, tint: "bg-amber-600 text-white" },
                { label: "Search", onClick: () => { setLauncher(false); setPalette(true); }, icon: Search, tint: "bg-stone text-ink" },
                { label: "Website", href: "/", icon: VeridianMarkIcon, tint: "bg-alabaster text-pine border border-stone" },
              ].map((x) =>
                "href" in x ? (
                  <Link key={x.label} href={x.href!} className="flex flex-col items-center gap-2 rounded-xl p-3 text-center transition-colors hover:bg-alabaster">
                    <span className={`flex size-11 items-center justify-center rounded-xl ${x.tint}`}>
                      <x.icon className="size-5" aria-hidden />
                    </span>
                    <span className="text-[11.5px] font-semibold text-ink">{x.label}</span>
                  </Link>
                ) : (
                  <button key={x.label} type="button" onClick={x.onClick} className="flex flex-col items-center gap-2 rounded-xl p-3 text-center transition-colors hover:bg-alabaster">
                    <span className={`flex size-11 items-center justify-center rounded-xl ${x.tint}`}>
                      <x.icon className="size-5" aria-hidden />
                    </span>
                    <span className="text-[11.5px] font-semibold text-ink">{x.label}</span>
                  </button>
                ),
              )}
            </div>
          </div>
        )}
      </div>

      <nav className="mt-3 flex-1 overflow-y-auto px-3" aria-label="Workspace apps">
        {(["Contact Center", "CRM & Revenue", "Back-Office & AI"] as const).map((group) => (
          <div key={group} className="mb-3">
            <p className="px-3 pt-2 pb-1 font-mono text-[10px] font-semibold tracking-[0.14em] text-alabaster/40 uppercase">{group}</p>
            {VIEWS.filter((v) => MODULES[v].group === group).map((v) => {
              const m = MODULES[v];
              const active = view === v;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => go(v)}
                  aria-current={active ? "page" : undefined}
                  className={`group flex w-full items-center gap-3 rounded-brand px-3 py-2 text-left text-sm transition-colors ${
                    active ? "bg-white/10 font-semibold text-alabaster" : "text-alabaster/65 hover:bg-white/[0.05] hover:text-alabaster"
                  }`}
                >
                  <m.icon className={`size-[18px] ${active ? "text-terracotta" : ""}`} aria-hidden />
                  <span className="flex-1">{m.label}</span>
                  {badges[v] ? <span className="rounded-md bg-white/10 px-1.5 font-mono text-[11px] text-alabaster/80">{badges[v]}</span> : null}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="space-y-2 border-t border-white/10 p-3">
        <p className="flex items-center gap-2 px-2 font-mono text-[11px] text-alabaster/55">
          <span className={`size-1.5 rounded-full ${live ? "bg-emerald-400" : "bg-amber-500"}`} />
          {live ? "Realtime sync on" : "Connecting realtime…"}
        </p>
        <button
          type="button"
          onClick={reset}
          disabled={resetting}
          className="flex w-full items-center gap-2 rounded-brand px-2 py-2 text-left text-[13px] text-alabaster/65 hover:bg-white/[0.05] hover:text-alabaster disabled:opacity-60"
        >
          <RotateCcw className={`size-4 ${resetting ? "animate-spin" : ""}`} aria-hidden />
          {resetting ? "Regenerating…" : confirmReset ? "Click again to wipe & reseed" : "Reset sample data"}
        </button>
        <div className="flex items-center gap-2 rounded-brand bg-white/[0.04] p-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-terracotta text-[11px] font-bold text-white">
            {isDemo ? "DM" : email.slice(0, 2).toUpperCase()}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12.5px] font-semibold text-alabaster">{isDemo ? "Demo workspace" : email}</span>
            <span className="block text-[11px] text-alabaster/50">{isDemo ? "Shared sandbox" : "Workspace owner"}</span>
          </span>
          <form action={signOut}>
            <button type="submit" className="flex size-8 items-center justify-center rounded-lg text-alabaster/60 hover:bg-white/10 hover:text-alabaster" aria-label="Sign out">
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <ShellContext.Provider value={{ view, go, openAccount: setAccount, openCopilot }}>
      <SoftphoneProvider>
      <div className="flex h-dvh overflow-hidden bg-alabaster">
        <aside className="hidden w-64 shrink-0 bg-obsidian lg:block">{sidebar}</aside>

        {mobileNav && (
          <div className="fixed inset-0 z-[60] lg:hidden">
            <div className="absolute inset-0 bg-obsidian/50" onClick={() => setMobileNav(false)} aria-hidden />
            <aside className="absolute inset-y-0 left-0 w-72 animate-fade-in bg-obsidian">
              <button type="button" onClick={() => setMobileNav(false)} className="absolute top-4 right-3 z-10 flex size-8 items-center justify-center rounded-lg text-alabaster/70" aria-label="Close menu">
                <X className="size-4" />
              </button>
              {sidebar}
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 shrink-0 items-center gap-3 border-b border-stone bg-white/85 px-4 backdrop-blur-xl sm:px-6">
            <button type="button" onClick={() => setMobileNav(true)} className="flex size-9 items-center justify-center rounded-lg text-ink lg:hidden" aria-label="Open menu">
              <Menu className="size-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-bold tracking-[-0.02em] text-ink">{meta.label}</h1>
              <p className="hidden truncate text-xs text-ink-muted sm:block">{meta.description}</p>
            </div>
            <button
              type="button"
              onClick={() => setPalette(true)}
              className="mx-auto hidden h-10 w-full max-w-xs items-center gap-2.5 rounded-brand border border-stone bg-alabaster/70 px-3 text-sm text-ink-subtle transition-colors hover:border-pine/40 2xl:flex"
            >
              <Search className="size-4" aria-hidden />
              <span className="flex-1 text-left">Search anything…</span>
              <kbd className="rounded border border-stone bg-white px-1.5 font-mono text-[10px]">Ctrl K</kbd>
            </button>
            <div className="ml-auto flex items-center gap-2 2xl:ml-0">
              <AgentPresenceBar />
              <button type="button" onClick={() => setPalette(true)} className="flex size-9 items-center justify-center rounded-lg text-ink-muted hover:bg-alabaster 2xl:hidden" aria-label="Search (Ctrl K)">
                <Search className="size-[18px]" />
              </button>
              <button
                type="button"
                onClick={() => (copilot.open ? setCopilot((c) => ({ ...c, open: false })) : openCopilot())}
                aria-pressed={copilot.open}
                className={`inline-flex h-9 items-center gap-2 rounded-brand px-3 text-sm font-semibold transition-colors ${
                  copilot.open ? "bg-amber-600 text-white" : "border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                }`}
              >
                <Sparkles className="size-4" aria-hidden />
                <span className="hidden 2xl:inline">AI Co-Pilot</span>
              </button>
            </div>
          </header>

          {isDemo && (
            <div className="flex items-center justify-center gap-2 border-b border-terracotta/20 bg-terracotta-50 px-4 py-1.5 text-center text-[12.5px] text-terracotta-hover">
              <Sparkles className="size-3.5 shrink-0" aria-hidden />
              Shared demo sandbox — changes are visible to other visitors in real time.
              <Link href="/#get-started" className="font-semibold underline underline-offset-2">
                Get your own workspace
              </Link>
            </div>
          )}

          <div className="flex min-h-0 flex-1">
            <main ref={mainRef} className="min-w-0 flex-1 overflow-y-auto">
              <div key={view} className="mx-auto max-w-[1400px] animate-fade-up p-4 sm:p-6 lg:p-8">
                <Current />
              </div>
            </main>
            {copilot.open && <CopilotDrawer key={copilot.key} initialAgent={copilot.agent} initialPrompt={copilot.prompt} onClose={() => setCopilot((c) => ({ ...c, open: false }))} />}
          </div>
        </div>
      </div>

      {palette && <CommandPalette onClose={() => setPalette(false)} />}
      {account && <Customer360Drawer account={account} onClose={() => setAccount(null)} />}
      <PersistentSoftphoneDock />
      <Toasts />
      </SoftphoneProvider>
    </ShellContext.Provider>
  );
}

function VeridianMarkIcon({ className }: { className?: string }) {
  return <VeridianMark className={className} />;
}
