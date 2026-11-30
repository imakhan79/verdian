"use client";

import { createContext, useContext, useMemo, useState } from "react";

export const CURRENCIES = {
  USD: { symbol: "$", label: "USD $", rate: 1, locale: "en-US" },
  EUR: { symbol: "€", label: "EUR €", rate: 0.92, locale: "de-DE" },
  GBP: { symbol: "£", label: "GBP £", rate: 0.79, locale: "en-GB" },
} as const;

export type CurrencyCode = keyof typeof CURRENCIES;

type Ctx = { currency: CurrencyCode; setCurrency: (c: CurrencyCode) => void; format: (usd: number, opts?: { compact?: boolean }) => string };

const CurrencyContext = createContext<Ctx | null>(null);

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside <CurrencyProvider>");
  return ctx;
}

/** Shared by the utility bar switcher and the pricing calculator. Rates are indicative list-price conversions. */
export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const value = useMemo<Ctx>(() => {
    const c = CURRENCIES[currency];
    return {
      currency,
      setCurrency,
      format: (usd, opts) =>
        new Intl.NumberFormat(c.locale, {
          style: "currency",
          currency,
          maximumFractionDigits: 0,
          notation: opts?.compact ? "compact" : "standard",
        }).format(usd * c.rate),
    };
  }, [currency]);
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}
