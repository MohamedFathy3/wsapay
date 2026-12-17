// src/hooks/useDashboard.ts
import { useMemo, useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { Ledger } from "@/models/ledger.model";
import { useLedger } from "./useLedger";

export type PeriodKey = "this-month" | "last-month" | "last-90" | "all";

export const PERIOD_OPTIONS: { key: PeriodKey; label: () => string }[] = [
  {
    key: "this-month",
    label: () => {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const fmt = (d: Date, m = true) =>
        d.toLocaleDateString("en-GB", {
          day: "2-digit",
          ...(m ? { month: "short" } : {}),
        });
      return `${fmt(start, false)} – ${fmt(now)} ${now.getFullYear()}`;
    },
  },
  {
    key: "last-month",
    label: () =>
      new Date(
        new Date().getFullYear(),
        new Date().getMonth() - 1,
        1,
      ).toLocaleDateString("en-GB", {
        month: "long",
        year: "numeric",
      }),
  },
  { key: "last-90", label: () => "Last 90 days" },
  { key: "all", label: () => "All time" },
];

function rangeFor(key: PeriodKey): { from: Date | null; to: Date | null } {
  const now = new Date();
  if (key === "this-month")
    return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: now };
  if (key === "last-month")
    return {
      from: new Date(now.getFullYear(), now.getMonth() - 1, 1),
      to: new Date(now.getFullYear(), now.getMonth(), 0),
    };
  if (key === "last-90")
    return { from: new Date(now.getTime() - 90 * 86_400_000), to: now };
  return { from: null, to: null };
}

/** 🪝 الداشبورد: العملة والفترة المختارتين + إحصائيات كشف الحساب لنفس العملة */
export function useDashboard() {
  const { user } = useApp();
  const balances = user?.balances ?? [];
  const [currencyChoice, setCurrency] = useState<string | null>(null);
  const [period, setPeriod] = useState<PeriodKey>("this-month");

  const currency =
    currencyChoice ??
    balances.find((b) => b.currency === "USD")?.currency ??
    balances[0]?.currency ??
    "USD";
  const { ledger, currentBalance, isLoading, isError } = useLedger(currency);

  const view = useMemo(() => {
    const { from, to } = rangeFor(period);
    const entries = ledger.between(from, to);
    return {
      entries,
      summary: Ledger.summarize(entries),
      opening: ledger.openingFor(from),
    };
  }, [ledger, period]);

  const recent = useMemo(
    () => [...ledger.entries].reverse().slice(0, 6),
    [ledger],
  );

  return {
    user,
    balances,
    currency,
    setCurrency,
    currencies: balances.map((b) => b.currency),
    period,
    setPeriod,
    currentBalance,
    ...view,
    recent,
    isLoading,
    isError,
  };
}

export type UseDashboardResult = ReturnType<typeof useDashboard>;
