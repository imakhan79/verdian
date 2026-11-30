"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { createClient } from "@/utils/supabase/client";
import type { ActionResult, Collection, Patch, WorkspaceData } from "@/lib/workspace/types";

type Row = { id: string; created_at: string };

type State = WorkspaceData;
type Msg = { type: "merge"; patch: Patch } | { type: "remove"; collection: Collection; id: string } | { type: "replace"; data: WorkspaceData };

const ASCENDING: Collection[] = ["automations", "agents", "roster", "kb"];

function upsert<T extends Row>(rows: T[], incoming: T[], collection: Collection): T[] {
  const byId = new Map(rows.map((r) => [r.id, r]));
  for (const r of incoming) byId.set(r.id, { ...byId.get(r.id), ...r });
  const out = Array.from(byId.values()).sort((a, b) =>
    ASCENDING.includes(collection) ? a.created_at.localeCompare(b.created_at) : b.created_at.localeCompare(a.created_at),
  );
  return collection === "activity" ? out.slice(0, 80) : out;
}

function reducer(state: State, msg: Msg): State {
  switch (msg.type) {
    case "replace":
      return msg.data;
    case "remove":
      return { ...state, [msg.collection]: (state[msg.collection] as Row[]).filter((r) => r.id !== msg.id) };
    case "merge": {
      const next = { ...state };
      for (const key of Object.keys(msg.patch) as Collection[]) {
        const rows = msg.patch[key] as Row[] | undefined;
        if (rows?.length) (next[key] as Row[]) = upsert(state[key] as Row[], rows, key);
      }
      return next;
    }
  }
}

export type Toast = { id: number; tone: "success" | "error" | "info"; text: string };

type RunOptions<T> = {
  /** Applied immediately; reverted with `rollback` if the server rejects the change. */
  optimistic?: Patch;
  rollback?: Patch;
  /** Rows to drop immediately (e.g. deletes). Restored via `rollback` on failure. */
  remove?: { collection: Collection; id: string };
  action: () => Promise<ActionResult<T>>;
  success?: string | ((data: T) => string);
};

type Ctx = {
  data: WorkspaceData;
  userId: string;
  email: string;
  isDemo: boolean;
  live: boolean;
  toasts: Toast[];
  notify: (text: string, tone?: Toast["tone"]) => void;
  dismiss: (id: number) => void;
  run: <T>(opts: RunOptions<T>) => Promise<T | null>;
  replaceAll: (data: WorkspaceData) => void;
  discard: (collection: Collection, id: string) => void;
};

const WorkspaceContext = createContext<Ctx | null>(null);

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside <WorkspaceProvider>");
  return ctx;
}

const REALTIME_TABLES: { table: string; collection: Collection }[] = [
  { table: "deals", collection: "deals" },
  { table: "tickets", collection: "tickets" },
  { table: "invoices", collection: "invoices" },
  { table: "workflow_automations", collection: "automations" },
  { table: "ai_agents", collection: "agents" },
  { table: "activity_events", collection: "activity" },
  { table: "voice_calls", collection: "calls" },
  { table: "call_queues", collection: "queues" },
  { table: "dialer_campaigns", collection: "campaigns" },
  { table: "agent_roster", collection: "roster" },
  { table: "kb_articles", collection: "kb" },
];

export function WorkspaceProvider({
  initial,
  userId,
  email,
  isDemo,
  children,
}: {
  initial: WorkspaceData;
  userId: string;
  email: string;
  isDemo: boolean;
  children: React.ReactNode;
}) {
  const [data, dispatch] = useReducer(reducer, initial);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [live, setLive] = useState(false);
  const toastId = useRef(0);

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const notify = useCallback(
    (text: string, tone: Toast["tone"] = "success") => {
      const id = ++toastId.current;
      setToasts((t) => [...t.slice(-3), { id, tone, text }]);
      setTimeout(() => dismiss(id), tone === "error" ? 7000 : 4500);
    },
    [dismiss],
  );

  const run = useCallback(
    async <T,>({ optimistic, rollback, remove, action, success }: RunOptions<T>): Promise<T | null> => {
      if (optimistic) dispatch({ type: "merge", patch: optimistic });
      if (remove) dispatch({ type: "remove", ...remove });
      let result: ActionResult<T>;
      try {
        result = await action();
      } catch {
        result = { ok: false, error: "Network error — your change wasn't saved." };
      }
      if (!result.ok) {
        if (rollback) dispatch({ type: "merge", patch: rollback });
        notify(result.error, "error");
        return null;
      }
      dispatch({ type: "merge", patch: result.patch });
      if (success) notify(typeof success === "function" ? success(result.data) : success);
      result.notices.forEach((n) => notify(n, "info"));
      return result.data;
    },
    [notify],
  );

  const replaceAll = useCallback((next: WorkspaceData) => dispatch({ type: "replace", data: next }), []);
  const discard = useCallback((collection: Collection, id: string) => dispatch({ type: "remove", collection, id }), []);

  // Realtime: other tabs, teammates on the shared demo, and automations stream in live.
  useEffect(() => {
    const supabase = createClient();
    let channel = supabase.channel(`workspace:${userId}`);
    for (const { table, collection } of REALTIME_TABLES) {
      channel = channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table, filter: `user_id=eq.${userId}` },
        (payload) => {
          if (payload.eventType === "DELETE") {
            const id = (payload.old as { id?: string }).id;
            if (id) dispatch({ type: "remove", collection, id });
          } else {
            dispatch({ type: "merge", patch: { [collection]: [payload.new] } as Patch });
          }
        },
      );
    }
    channel.subscribe((status) => setLive(status === "SUBSCRIBED"));
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const value = useMemo<Ctx>(
    () => ({ data, userId, email, isDemo, live, toasts, notify, dismiss, run, replaceAll, discard }),
    [data, userId, email, isDemo, live, toasts, notify, dismiss, run, replaceAll, discard],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

/** Current time, ticking every `ms`. Null during server render to avoid hydration mismatches. */
export function useNow(ms = 1000): number | null {
  const subscribe = useCallback(
    (onTick: () => void) => {
      const id = setInterval(onTick, ms);
      return () => clearInterval(id);
    },
    [ms],
  );
  // Quantised to the tick so the snapshot is stable between ticks.
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / ms) * ms,
    () => null,
  );
}
