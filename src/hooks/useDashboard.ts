// src/hooks/useDashboard.ts
import { shownBalances } from "@/lib/currency-status";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useApp } from "@/contexts/AppContext";
import { Ledger, type LedgerSummary } from "@/models/ledger.model";
import { dashboardService } from "@/services/dashboard.service";
import { useLedger } from "./useLedger";

/** نقطة يومية في شارت المرسل/المستلم */
export interface DailyPayments {
  date: Date;
  sent: number;
  received: number;
}

/** YYYY-MM-DD بالتوقيت المحلي */
const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const toNumber = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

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
  // عملة مقفولة أو رصيدها صفر مش بتظهر في الداشبورد
  const balances = shownBalances(user?.balances);
  const [currencyChoice, setCurrency] = useState<string | null>(null);
  const [period, setPeriod] = useState<PeriodKey>("this-month");

  const currency =
    currencyChoice ??
    balances.find((b) => b.currency === "USD")?.currency ??
    balances[0]?.currency ??
    "USD";
  const { ledger, currentBalance, isLoading, isError } = useLedger(currency);
  const range = useMemo(() => rangeFor(period), [period]);

  // 📊 GET /dashboard/report — الكروت وشارت المرسل/المستلم
  const reportQuery = useQuery({
    queryKey: ["dashboard-report", period, currency],
    queryFn: () =>
      dashboardService.getReport({
        start_date: isoDay(range.from ?? new Date(2000, 0, 1)),
        end_date: isoDay(range.to ?? new Date()),
        currency,
      }),
    staleTime: 60_000,
  });

  const view = useMemo(() => {
    const entries = ledger.between(range.from, range.to);
    const fromLedger = Ledger.summarize(entries);
    const report = reportQuery.data;

    // من كشف الحساب، لو التقرير مش متاح
    const ledgerDaily = new Map<string, DailyPayments>();
    for (const e of entries) {
      if (!e.isApproved || (e.kind !== "sent" && e.kind !== "received")) continue;
      const day = new Date(e.date);
      day.setHours(0, 0, 0, 0);
      const row = ledgerDaily.get(day.toISOString()) ?? { date: day, sent: 0, received: 0 };
      if (e.kind === "sent") row.sent += e.cents / 100;
      else row.received += e.cents / 100;
      ledgerDaily.set(day.toISOString(), row);
    }

    // التقرير بيحسب للمستخدم اللي عامل login؛ لو رجّع المرسل والمستلم صفر وكشف الحساب
    // فيه مدفوعات في نفس الفترة، يبقى الطلب ماتعرّفش على المستخدم، فبنعرض أرقام كشف الحساب.
    const reportLooksAnonymous =
      !!report &&
      fromLedger.sent + fromLedger.received > 0 &&
      toNumber(report.statistics?.payments_sent) === 0 &&
      toNumber(report.statistics?.payments_received) === 0;
    if (reportLooksAnonymous) {
      console.warn(
        "[dashboard] /dashboard/report returned zeros while the statement has payments; showing statement figures.",
      );
    }
    const useReport = !!report && !reportLooksAnonymous;

    const summary: LedgerSummary = useReport
      ? {
          ...fromLedger,
          sent: toNumber(report.statistics.payments_sent),
          received: toNumber(report.statistics.payments_received),
          completedPayments: toNumber(report.statistics.completed_payments),
          partners: toNumber(report.statistics.active_trading_partners),
        }
      : fromLedger;

    const payments: DailyPayments[] = useReport
      ? (report.chart ?? []).map((row) => ({
          date: new Date(`${row.date}T00:00:00`),
          sent: toNumber(row.sent),
          received: toNumber(row.received),
        }))
      : [...ledgerDaily.values()].sort((a, b) => a.date.getTime() - b.date.getTime());

    return {
      entries,
      summary,
      payments,
      opening: ledger.openingFor(range.from),
    };
  }, [ledger, range, reportQuery.data]);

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
    isLoading: isLoading || reportQuery.isLoading,
    isError,
  };
}

export type UseDashboardResult = ReturnType<typeof useDashboard>;
