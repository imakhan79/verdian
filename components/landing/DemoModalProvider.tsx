"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { DemoModal } from "./DemoModal";

type Ctx = { openDemo: (intent?: DemoIntent) => void };
export type DemoIntent = "demo" | "trial";

const DemoModalContext = createContext<Ctx | null>(null);

export function useDemoModal() {
  const ctx = useContext(DemoModalContext);
  if (!ctx) throw new Error("useDemoModal must be used inside <DemoModalProvider>");
  return ctx;
}

export function DemoModalProvider({ children }: { children: React.ReactNode }) {
  const [intent, setIntent] = useState<DemoIntent | null>(null);
  // A fresh key per opening resets the form after a previous successful submission.
  const [session, setSession] = useState(0);

  const openDemo = useCallback((next: DemoIntent = "demo") => {
    setSession((s) => s + 1);
    setIntent(next);
  }, []);

  return (
    <DemoModalContext.Provider value={{ openDemo }}>
      {children}
      {intent && <DemoModal key={session} intent={intent} onClose={() => setIntent(null)} />}
    </DemoModalContext.Provider>
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { intent?: DemoIntent };

/** A button that opens the demo / trial modal. Usable from Server Components. */
export function OpenDemoButton({ intent = "demo", onClick, ...rest }: ButtonProps) {
  const { openDemo } = useDemoModal();
  return (
    <button
      type="button"
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        openDemo(intent);
      }}
    />
  );
}
