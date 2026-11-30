"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  CornerDownLeft,
  Globe,
  LayoutDashboard,
  Menu,
  Search,
  X,
} from "lucide-react";
import { INDUSTRIES, MODULES, SITE_SEARCH } from "@/lib/content";
import { VeridianLogo } from "./VeridianLogo";
import { useDemoModal } from "./DemoModalProvider";

export type NavUser = { email: string } | null;

type PanelId = "platform" | "industries";
type NavItem = { label: string } & ({ panel: PanelId } | { href: string });

const NAV: NavItem[] = [
  { label: "Platform", panel: "platform" },
  { label: "Solutions", href: "#autonomous-execution" },
  { label: "Industries", panel: "industries" },
  { label: "Customers", href: "#customers" },
  { label: "Pricing", href: "#get-started" },
];

const REGIONS = [
  { code: "US", label: "Americas", lang: "English" },
  { code: "UK", label: "United Kingdom & Ireland", lang: "English" },
  { code: "DE", label: "DACH", lang: "Deutsch" },
  { code: "FR", label: "France", lang: "Français" },
  { code: "JP", label: "Japan", lang: "日本語" },
  { code: "SG", label: "Asia Pacific", lang: "English" },
];

function initials(email: string) {
  const name = email.split("@")[0].replace(/[^a-zA-Z]+/g, " ").trim();
  const parts = name.split(" ").filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase() || "U";
}

export function MegaNavbar({ user }: { user: NavUser }) {
  const { openDemo } = useDemoModal();
  const [panel, setPanel] = useState<PanelId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const [region, setRegion] = useState(REGIONS[0]);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setPanel(null), 140);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPanel(null);
        setRegionOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setPanel(null);
        setRegionOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const closeAll = () => {
    setPanel(null);
    setMobileOpen(false);
    setRegionOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 border-b transition-colors duration-200 ${
        scrolled || panel ? "border-stone bg-alabaster/85 backdrop-blur-xl" : "border-transparent bg-alabaster/60 backdrop-blur-md"
      }`}
    >
      <div className="container-page flex h-16 items-center gap-6">
        <Link href="/" className="shrink-0 rounded-md" aria-label="Veridian home" onClick={closeAll}>
          <VeridianLogo />
        </Link>

        <nav aria-label="Primary" className="hidden flex-1 items-center justify-center lg:flex">
          <ul className="flex items-center gap-1">
            {NAV.map((item) =>
              "panel" in item ? (
                <li key={item.label} onMouseEnter={() => { cancelClose(); setPanel(item.panel); }} onMouseLeave={scheduleClose}>
                  <button
                    type="button"
                    aria-expanded={panel === item.panel}
                    aria-controls={`mega-${item.panel}`}
                    onClick={() => setPanel((p) => (p === item.panel ? null : item.panel))}
                    className={`inline-flex h-10 items-center gap-1 rounded-lg px-3.5 text-[14.5px] font-medium transition-colors ${
                      panel === item.panel ? "bg-white text-pine shadow-sm" : "text-ink/80 hover:text-ink"
                    }`}
                  >
                    {item.label}
                    <ChevronDown
                      className={`size-3.5 transition-transform duration-200 ${panel === item.panel ? "rotate-180" : ""}`}
                      aria-hidden
                    />
                  </button>
                </li>
              ) : (
                <li key={item.label}>
                  <a
                    href={item.href}
                    onClick={closeAll}
                    className="inline-flex h-10 items-center rounded-lg px-3.5 text-[14.5px] font-medium text-ink/80 transition-colors hover:text-ink"
                  >
                    {item.label}
                  </a>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex size-10 items-center justify-center rounded-lg text-ink/75 transition-colors hover:bg-white hover:text-ink"
            aria-label="Search (Ctrl+K)"
          >
            <Search className="size-[18px]" />
          </button>

          <div className="relative hidden sm:block">
            <button
              type="button"
              aria-expanded={regionOpen}
              aria-haspopup="listbox"
              onClick={() => setRegionOpen((o) => !o)}
              className="flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-ink/75 transition-colors hover:bg-white hover:text-ink"
            >
              <Globe className="size-[18px]" aria-hidden />
              {region.code}
              <span className="sr-only">Change region, currently {region.label}</span>
            </button>
            {regionOpen && (
              <ul
                role="listbox"
                aria-label="Region"
                className="absolute top-12 right-0 w-64 animate-pop-in rounded-brand border border-stone bg-white p-1.5 shadow-xl"
              >
                {REGIONS.map((r) => (
                  <li key={r.code}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={r.code === region.code}
                      onClick={() => {
                        setRegion(r);
                        setRegionOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-alabaster"
                    >
                      <span>
                        <span className="block font-medium text-ink">{r.label}</span>
                        <span className="text-xs text-ink-muted">{r.lang}</span>
                      </span>
                      {r.code === region.code && <Check className="size-4 text-pine" aria-hidden />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <span className="mx-1.5 hidden h-6 w-px bg-stone md:block" aria-hidden />

          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              <span
                className="flex items-center gap-2 rounded-full border border-stone bg-white py-1 pr-3 pl-1 text-[13px] text-ink-muted"
                title={user.email}
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-pine text-[11px] font-bold text-alabaster">
                  {initials(user.email)}
                </span>
                <span className="max-w-[160px] truncate">{user.email}</span>
              </span>
              <Link
                href="/dashboard"
                className="inline-flex h-10 items-center gap-2 rounded-brand bg-pine px-4 text-sm font-semibold text-alabaster transition-colors hover:bg-pine-800"
              >
                <LayoutDashboard className="size-4" aria-hidden />
                Workspace Dashboard
              </Link>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/login"
                className="inline-flex h-10 items-center rounded-brand px-3.5 text-sm font-semibold text-ink transition-colors hover:text-pine"
              >
                Sign In
              </Link>
              <button
                type="button"
                onClick={() => openDemo("trial")}
                className="inline-flex h-10 items-center rounded-brand bg-terracotta px-4 text-sm font-semibold text-white shadow-[0_6px_16px_-8px_rgba(224,90,54,0.8)] transition-colors hover:bg-terracotta-hover"
              >
                Start Free Trial
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex size-10 items-center justify-center rounded-lg text-ink lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>

      {panel && (
        <div
          id={`mega-${panel}`}
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
          className="absolute inset-x-0 top-full hidden animate-pop-in border-b border-stone bg-white shadow-[0_30px_60px_-30px_rgba(15,20,19,0.35)] lg:block"
        >
          {panel === "platform" ? <PlatformPanel onNavigate={closeAll} /> : <IndustriesPanel onNavigate={closeAll} />}
        </div>
      )}

      {mobileOpen && <MobileMenu user={user} onClose={() => setMobileOpen(false)} onTrial={() => { setMobileOpen(false); openDemo("trial"); }} />}
      {searchOpen && <SearchPalette onClose={() => setSearchOpen(false)} />}
    </header>
  );
}

function PlatformPanel({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="container-page grid grid-cols-12 gap-8 py-8">
      <div className="col-span-9">
        <p className="eyebrow text-ink-subtle">The Veridian Platform</p>
        <ul className="mt-4 grid grid-cols-2 gap-1">
          {MODULES.map((m) => (
            <li key={m.slug}>
              <a href="#platform" onClick={onNavigate} className="group flex gap-3.5 rounded-brand p-3 transition-colors hover:bg-alabaster">
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${m.badge}`}>
                  <m.icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="flex items-center gap-1 text-[15px] font-semibold text-ink group-hover:text-pine">
                    {m.title}
                    <ArrowRight className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" aria-hidden />
                  </span>
                  <span className="text-[13px] text-ink-muted">{m.tagline}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <a
        href="#autonomous-execution"
        onClick={onNavigate}
        className="group relative col-span-3 overflow-hidden rounded-brand bg-pine p-6 text-alabaster"
      >
        <div className="bg-grid absolute inset-0 opacity-25 [background-size:22px_22px]" aria-hidden />
        <div className="relative flex h-full flex-col">
          <span className="eyebrow text-terracotta-50/80">What&apos;s new</span>
          <p className="mt-3 font-display text-xl leading-snug font-bold tracking-[-0.02em]">
            Veridian 4.0 introduces Autonomous Revenue Workflows.
          </p>
          <p className="mt-2 text-sm text-alabaster/70">Agents that plan, act and verify across every module.</p>
          <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold">
            Read the launch report
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </span>
        </div>
      </a>
    </div>
  );
}

function IndustriesPanel({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="container-page grid grid-cols-12 gap-8 py-8">
      <div className="col-span-8">
        <p className="eyebrow text-ink-subtle">Built for regulated, global industries</p>
        <ul className="mt-4 grid grid-cols-2 gap-1">
          {INDUSTRIES.map((i) => (
            <li key={i.slug}>
              <a href="#industries" onClick={onNavigate} className="group flex gap-3.5 rounded-brand p-3 transition-colors hover:bg-alabaster">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-stone bg-white text-pine">
                  <i.icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-[15px] font-semibold text-ink group-hover:text-pine">{i.label}</span>
                  <span className="text-[13px] text-ink-muted">{i.short}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="col-span-4 rounded-brand border border-stone bg-alabaster p-6">
        <p className="eyebrow text-ink-subtle">Industry benchmark</p>
        <p className="mt-3 display text-5xl text-pine">71%</p>
        <p className="mt-1 text-sm font-medium text-ink">faster client onboarding in financial services</p>
        <p className="mt-4 text-sm text-ink-muted">
          Pre-built data models, compliance controls and agent playbooks for each industry — live in weeks, not quarters.
        </p>
        <a href="#industries" onClick={onNavigate} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta hover:text-terracotta-hover">
          Explore industry solutions <ArrowRight className="size-4" aria-hidden />
        </a>
      </div>
    </div>
  );
}

function MobileMenu({ user, onClose, onTrial }: { user: NavUser; onClose: () => void; onTrial: () => void }) {
  const [open, setOpen] = useState<PanelId | null>(null);
  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 animate-fade-in bg-obsidian/40" onClick={onClose} aria-hidden />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-sm animate-fade-in flex-col bg-alabaster shadow-2xl">
        <div className="flex h-16 items-center justify-between border-b border-stone px-5">
          <VeridianLogo />
          <button type="button" onClick={onClose} className="flex size-10 items-center justify-center rounded-lg" aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile">
          {NAV.map((item) =>
            "panel" in item ? (
              <div key={item.label} className="border-b border-stone/70">
                <button
                  type="button"
                  aria-expanded={open === item.panel}
                  onClick={() => setOpen((o) => (o === item.panel ? null : item.panel))}
                  className="flex w-full items-center justify-between px-2 py-3.5 text-base font-semibold text-ink"
                >
                  {item.label}
                  <ChevronDown className={`size-4 transition-transform ${open === item.panel ? "rotate-180" : ""}`} aria-hidden />
                </button>
                {open === item.panel && (
                  <ul className="pb-3">
                    {(item.panel === "platform" ? MODULES.map((m) => ({ k: m.slug, t: m.title, icon: m.icon, href: "#platform" })) : INDUSTRIES.map((i) => ({ k: i.slug, t: i.label, icon: i.icon, href: "#industries" }))).map((l) => (
                      <li key={l.k}>
                        <a href={l.href} onClick={onClose} className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-[15px] text-ink-muted hover:bg-white hover:text-ink">
                          <l.icon className="size-4 text-pine" aria-hidden />
                          {l.t}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <a key={item.label} href={item.href} onClick={onClose} className="block border-b border-stone/70 px-2 py-3.5 text-base font-semibold text-ink">
                {item.label}
              </a>
            ),
          )}
        </nav>
        <div className="grid gap-2 border-t border-stone p-5">
          {user ? (
            <>
              <p className="truncate text-center text-sm text-ink-muted">Signed in as {user.email}</p>
              <Link href="/dashboard" className="flex h-11 items-center justify-center gap-2 rounded-brand bg-pine font-semibold text-alabaster">
                <LayoutDashboard className="size-4" aria-hidden /> Workspace Dashboard
              </Link>
            </>
          ) : (
            <>
              <button type="button" onClick={onTrial} className="h-11 rounded-brand bg-terracotta font-semibold text-white hover:bg-terracotta-hover">
                Start Free Trial
              </button>
              <Link href="/login" className="flex h-11 items-center justify-center rounded-brand border border-stone bg-white font-semibold text-ink">
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function SearchPalette({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? SITE_SEARCH.filter((r) => `${r.label} ${r.group}`.toLowerCase().includes(q)) : SITE_SEARCH;
  }, [query]);

  const go = useCallback(
    (href: string) => {
      onClose();
      if (href.startsWith("#")) document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      else window.location.assign(href);
    },
    [onClose],
  );

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search Veridian">
      <div className="absolute inset-0 animate-fade-in bg-obsidian/45 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div className="relative w-full max-w-xl animate-pop-in overflow-hidden rounded-2xl border border-stone bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-stone px-4">
          <Search className="size-5 text-ink-subtle" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter" && results[active]) {
                go(results[active].href);
              }
            }}
            placeholder="Search modules, industries, resources…"
            className="h-14 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-subtle"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `search-opt-${active}` : undefined}
          />
          <kbd className="rounded-md border border-stone px-1.5 py-0.5 text-[11px] text-ink-subtle">ESC</kbd>
        </div>
        <ul id="search-results" role="listbox" className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-ink-muted">No results for “{query}”.</li>}
          {results.map((r, i) => (
            <li key={`${r.group}-${r.label}`} id={`search-opt-${i}`} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(r.href)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm ${i === active ? "bg-pine-50 text-pine" : "text-ink"}`}
              >
                <span className="font-medium">{r.label}</span>
                <span className="flex items-center gap-2 text-xs text-ink-subtle">
                  {r.group}
                  {i === active && <CornerDownLeft className="size-3.5" aria-hidden />}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
