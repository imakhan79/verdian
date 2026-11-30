"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Building2, CornerDownLeft, Headset, KanbanSquare, ReceiptText, Search, Sparkles } from "lucide-react";
import { money } from "@/lib/workspace/format";
import { MODULES, VIEWS } from "./modules";
import { useShell } from "./shell-context";
import { useWorkspace } from "./WorkspaceProvider";

type Item = { id: string; group: string; label: string; hint?: string; icon: React.ComponentType<{ className?: string }>; run: () => void };

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const { data } = useWorkspace();
  const { go, openAccount, openCopilot } = useShell();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const items = useMemo<Item[]>(() => {
    const done = (fn: () => void) => () => {
      onClose();
      fn();
    };
    const accounts = Array.from(new Set([...data.deals, ...data.tickets, ...data.invoices].map((r) => r.account_name))).sort();
    return [
      ...VIEWS.map((v) => ({ id: `app-${v}`, group: "Apps", label: `Open ${MODULES[v].label}`, hint: MODULES[v].description, icon: MODULES[v].icon, run: done(() => go(v)) })),
      ...accounts.map((a) => ({ id: `acct-${a}`, group: "Accounts · Customer 360", label: a, icon: Building2, run: done(() => openAccount(a)) })),
      ...data.deals.map((d) => ({ id: d.id, group: "Deals", label: d.title, hint: `${d.account_name} · ${d.stage} · ${money(d.amount)}`, icon: KanbanSquare, run: done(() => { go("sales"); openAccount(d.account_name); }) })),
      ...data.tickets.map((t) => ({ id: t.id, group: "Tickets", label: `${t.ticket_number} ${t.subject}`, hint: `${t.account_name} · ${t.priority} · ${t.status}`, icon: Headset, run: done(() => go("service")) })),
      ...data.invoices.map((i) => ({ id: i.id, group: "Invoices", label: i.invoice_number, hint: `${i.account_name} · ${i.status} · ${money(i.amount)}`, icon: ReceiptText, run: done(() => go("finance")) })),
      { id: "ask", group: "AI", label: q ? `Ask Co-Pilot: “${q}”` : "Ask the AI Co-Pilot…", icon: Sparkles, run: done(() => openCopilot({ prompt: q || undefined })) },
    ];
  }, [data, go, openAccount, openCopilot, onClose, q]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items.filter((i) => i.group === "Apps" || i.group === "AI" || i.group.startsWith("Accounts")).slice(0, 14);
    return items.filter((i) => i.id === "ask" || `${i.label} ${i.hint ?? ""} ${i.group}`.toLowerCase().includes(s)).slice(0, 30);
  }, [items, q]);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  let lastGroup = "";
  return (
    <div className="fixed inset-0 z-[85] flex items-start justify-center px-4 pt-[10vh]" role="dialog" aria-modal="true" aria-label="Search workspace">
      <div className="absolute inset-0 animate-fade-in bg-obsidian/50 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div className="relative w-full max-w-2xl animate-pop-in overflow-hidden rounded-2xl border border-stone bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-stone px-4">
          <Search className="size-5 text-ink-subtle" aria-hidden />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter") {
                // Stop the keypress from "clicking" whatever the result focuses (e.g. a drawer's close button).
                e.preventDefault();
                results[active]?.run();
              }
            }}
            placeholder="Search or ask anything…"
            className="h-14 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-subtle"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-activedescendant={results[active] ? `cmdk-${active}` : undefined}
          />
          <kbd className="rounded-md border border-stone px-1.5 py-0.5 font-mono text-[10px] text-ink-subtle">ESC</kbd>
        </div>
        <ul id="cmdk-list" ref={listRef} role="listbox" className="max-h-[60vh] overflow-y-auto p-2">
          {results.map((r, i) => {
            const header = r.group !== lastGroup ? r.group : null;
            lastGroup = r.group;
            return (
              <li key={r.id} role="presentation">
                {header && <p className="px-3 pt-3 pb-1 font-mono text-[10px] font-semibold tracking-[0.12em] text-ink-subtle uppercase">{header}</p>}
                <button
                  type="button"
                  id={`cmdk-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={i === active}
                  onMouseEnter={() => setActive(i)}
                  onClick={r.run}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${i === active ? "bg-pine-50" : ""}`}
                >
                  <r.icon className={`size-4 shrink-0 ${r.group === "AI" ? "text-amber-600" : "text-pine"}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-ink">{r.label}</span>
                    {r.hint && <span className="block truncate text-xs text-ink-muted">{r.hint}</span>}
                  </span>
                  {i === active && <CornerDownLeft className="size-3.5 text-ink-subtle" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
