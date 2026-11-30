"use client";

import { createContext, useContext } from "react";
import type { Agent } from "@/lib/workspace/types";
import type { View } from "./modules";

export type Shell = {
  view: View;
  go: (v: View) => void;
  openAccount: (name: string) => void;
  openCopilot: (opts?: { agent?: Agent | null; prompt?: string }) => void;
};

export const ShellContext = createContext<Shell | null>(null);

export function useShell() {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error("useShell must be used inside <WorkspaceShell>");
  return ctx;
}
