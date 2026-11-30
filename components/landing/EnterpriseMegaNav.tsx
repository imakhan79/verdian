"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, ArrowUpRight, ChevronDown, CornerDownLeft, Menu, Search, X } from "lucide-react";
import { MEGA_MENUS, SITE_SEARCH, type MegaMenu } from "@/lib/content";
import { useDemoModal } from "./DemoModalProvider";
import { VeridianLogo } from "./VeridianLogo";

export type NavUser = { email: string } | null;
type MenuId = MegaMenu["id"];

export function EnterpriseMegaNav({ user }: { user: NavUser }) {
  const { openDemo } = useDemoModal();
  const [open, setOpen] = useState<MenuId | null>(null);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = () => closeTimer.current && clearTimeout(closeTimer.current);
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(null), 140);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobile]);

  const menu = MEGA_MENUS.find((m) => m.id === open);
  const closeAll = () => {
    setOpen(null);
    setMobile(false);
  };

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 border-b transition-colors duration-200 ${scrolled || open ? "border-stone bg-alabaster/80 backdrop-blur-xl" : "border-transparent bg-alabaster/55 backdrop-blur-md"}`}
    >
      <div className="container-page flex h-16 items-center gap-6">
        <Link href="/" aria-label="Veridian One home" onClick={closeAll} className="shrink-0">
          <VeridianLogo />
        </Link>

        <nav aria-label="Primary" className="hidden flex-1 justify-center lg:flex">
          <ul className="flex items-center gap-0.5">
            {MEGA_MENUS.map((m) => (
              <li key={m.id} onMouseEnter={() => { cancelClose(); setOpen(m.id); }} onMouseLeave={scheduleClose}>
                <button
                  type="button"
                  aria-expanded={open === m.id}
                  aria-controls={`mega-${m.id}`}
                  // Mouse hover already opened the panel, so a mouse click keeps it open;
                  // keyboard activation (detail === 0) toggles it.
                  onClick={(e) => {
                    const keyboard = e.detail === 0;
                    setOpen((o) => (o === m.id && keyboard ? null : m.id));
                  }}
                  className={`inline-flex h-10 items-center gap-1 rounded-lg px-3 text-[14.5px] font-medium transition-colors ${open === m.id ? "bg-white text-pine shadow-sm" : "text-ink/80 hover:text-ink"}`}
                >
                  {m.label}
                  <ChevronDown className={`size-3.5 transition-transform ${open === m.id ? "rotate-180" : ""}`} aria-hidden />
                </button>
              </li>
            ))}
            <li>
              <a href="#pricing" onClick={closeAll} className="inline-flex h-10 items-center rounded-lg px-3 text-[14.5px] font-medium text-ink/80 hover:text-ink">
                Pricing
              </a>
            </li>
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
          <button type="button" onClick={() => setSearch(true)} className="flex size-10 items-center justify-center rounded-lg text-ink/75 hover:bg-white hover:text-ink" aria-label="Search (Ctrl+K)">
            <Search className="size-[18px]" />
          </button>
          <span className="mx-1 hidden h-6 w-px bg-stone md:block" aria-hidden />
          {user ? (
            <Link href="/dashboard" className="group hidden h-10 items-center gap-2 rounded-brand bg-pine px-4 text-sm font-semibold text-alabaster hover:bg-pine-800 md:inline-flex" title={user.email}>
              Open Agent Console
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          ) : (
            <div className="hidden items-center gap-1.5 md:flex">
              <Link href="/login" className="inline-flex h-10 items-center rounded-brand px-3.5 text-sm font-semibold text-ink hover:text-pine">
                Sign In
              </Link>
              <button type="button" onClick={() => openDemo("trial")} className="inline-flex h-10 items-center rounded-brand bg-terracotta px-4 text-sm font-semibold text-white shadow-[0_6px_16px_-8px_rgba(224,90,54,0.8)] hover:bg-terracotta-hover">
                Start Free Trial
              </button>
            </div>
          )}
          <button type="button" onClick={() => setMobile(true)} className="flex size-10 items-center justify-center rounded-lg text-ink lg:hidden" aria-label="Open menu">
            <Menu className="size-5" />
          </button>
        </div>
      </div>

      {menu && (
        <div id={`mega-${menu.id}`} onMouseEnter={cancelClose} onMouseLeave={scheduleClose} className="absolute inset-x-0 top-full hidden animate-pop-in border-b border-stone bg-white shadow-[0_30px_60px_-30px_rgba(15,20,19,0.35)] lg:block">
          <div className="container-page grid grid-cols-12 gap-8 py-8">
            <div className="col-span-8">
              <p className="eyebrow text-ink-subtle">{menu.eyebrow}</p>
              <ul className="mt-4 grid grid-cols-2 gap-1">
                {menu.items.map((it) => (
                  <li key={it.title}>
                    <a href={it.href} onClick={closeAll} className="group flex gap-3.5 rounded-brand p-3 transition-colors hover:bg-alabaster">
                      <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${it.badge}`}>
                        <it.icon className="size-5" aria-hidden />
                      </span>
                      <span>
                        <span className="flex items-center gap-1 text-[15px] font-semibold text-ink group-hover:text-pine">
                          {it.title}
                          <ArrowRight className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" aria-hidden />
                        </span>
                        <span className="text-[13px] text-ink-muted">{it.tagline}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <a href={menu.feature.href} onClick={closeAll} className="group relative col-span-4 overflow-hidden rounded-brand bg-pine p-6 text-alabaster">
              <div className="bg-grid absolute inset-0 opacity-25 invert [background-size:22px_22px]" aria-hidden />
              <div className="relative flex h-full flex-col">
                <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-amber-400 uppercase">{menu.feature.eyebrow}</span>
                <p className="mt-3 font-display text-xl leading-snug font-bold tracking-[-0.02em]">{menu.feature.title}</p>
                <p className="mt-2 text-sm text-alabaster/70">{menu.feature.body}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold">
                  {menu.feature.cta}
                  <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                </span>
              </div>
            </a>
          </div>
        </div>
      )}

      {/* Portalled to <body>: the header's backdrop-filter would otherwise trap these fixed overlays inside it. */}
      {mobile &&
        createPortal(
          <MobileMenu
            user={user}
            onClose={() => setMobile(false)}
            onTrial={() => {
              setMobile(false);
              openDemo("trial");
            }}
          />,
          document.body,
        )}
      {search && createPortal(<SiteSearch onClose={() => setSearch(false)} />, document.body)}
    </header>
  );
}

function MobileMenu({ user, onClose, onTrial }: { user: NavUser; onClose: () => void; onTrial: () => void }) {
  const [open, setOpen] = useState<MenuId | null>(null);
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
          {MEGA_MENUS.map((m) => (
            <div key={m.id} className="border-b border-stone/70">
              <button type="button" aria-expanded={open === m.id} onClick={() => setOpen((o) => (o === m.id ? null : m.id))} className="flex w-full items-center justify-between px-2 py-3.5 text-base font-semibold text-ink">
                {m.label}
                <ChevronDown className={`size-4 transition-transform ${open === m.id ? "rotate-180" : ""}`} aria-hidden />
              </button>
              {open === m.id && (
                <ul className="pb-3">
                  {m.items.map((it) => (
                    <li key={it.title}>
                      <a href={it.href} onClick={onClose} className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-[15px] text-ink-muted hover:bg-white hover:text-ink">
                        <it.icon className="size-4 text-pine" aria-hidden />
                        {it.title}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <a href="#pricing" onClick={onClose} className="block border-b border-stone/70 px-2 py-3.5 text-base font-semibold text-ink">
            Pricing
          </a>
        </nav>
        <div className="grid gap-2 border-t border-stone p-5">
          {user ? (
            <Link href="/dashboard" className="flex h-11 items-center justify-center gap-2 rounded-brand bg-pine font-semibold text-alabaster">
              Open Agent Console <ArrowRight className="size-4" aria-hidden />
            </Link>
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

function SiteSearch({ onClose }: { onClose: () => void }) {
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
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search Veridian One">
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
              } else if (e.key === "Enter" && results[active]) go(results[active].href);
            }}
            placeholder="Search apps, industries, pricing…"
            className="h-14 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-subtle"
            role="combobox"
            aria-expanded="true"
            aria-controls="site-search-results"
            aria-activedescendant={results[active] ? `ss-${active}` : undefined}
          />
          <kbd className="rounded-md border border-stone px-1.5 py-0.5 font-mono text-[11px] text-ink-subtle">ESC</kbd>
        </div>
        <ul id="site-search-results" role="listbox" className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-ink-muted">No results for “{query}”.</li>}
          {results.map((r, i) => (
            <li key={`${r.group}-${r.label}`} id={`ss-${i}`} role="option" aria-selected={i === active}>
              <button type="button" onMouseEnter={() => setActive(i)} onClick={() => go(r.href)} className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm ${i === active ? "bg-pine-50 text-pine" : "text-ink"}`}>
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
