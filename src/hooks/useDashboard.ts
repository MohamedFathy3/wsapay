// src/hooks/useDashboard.ts
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { settingService } from "@/services/setting.service";
import { DashboardStats } from "@/models/dashboard-stats.model";
import type { TransferReportResponse } from "@/types/dashboard.types";

const STALE_TIME = 60_000;

// ✅ أسعار صرف احتياطية لو الـ API الخارجي وقع
const FALLBACK_RATES: Record<string, number> = { USD: 1, EUR: 1.08, GBP: 1.27 };

/** 🪝 بيانات الداشبورد: التقرير الشهري، الحسابات البنكية، أسعار الصرف، والإحصائيات */
export function useDashboard() {
  const { user, isLoading: isUserLoading } = useApp();
  const enabled = !!user?.id;

  const bankAccountsQuery = useQuery({
    queryKey: ["dashboard", user?.id, "bank-accounts"],
    queryFn: settingService.getBankAccounts,
    enabled,
    staleTime: STALE_TIME,
  });

  const reportQuery = useQuery({
    queryKey: ["dashboard", user?.id, "transfer-report"],
    queryFn: async () => {
      const response = await api.get<TransferReportResponse>(
        "/user/transfer-report",
      );
      if (response.data.result !== "success") {
        throw new Error(
          response.data.message || "Failed to load dashboard report",
        );
      }
      return {
        summary: response.data.summary ?? null,
        rows: response.data.data ?? [],
        total:
          response.data.meta?.total ?? response.data.summary?.transactions ?? 0,
      };
    },
    enabled,
    staleTime: STALE_TIME,
    retry: false,
  });

  const exchangeRatesQuery = useQuery({
    queryKey: ["exchange-rates"],
    queryFn: async (): Promise<Record<string, number>> => {
      try {
        const res = await fetch(
          "https://api.frankfurter.app/latest?from=USD&to=EUR,GBP",
        );
        if (!res.ok) throw new Error(`Rates API responded with ${res.status}`);
        const data = await res.json();
        if (data?.rates?.EUR && data?.rates?.GBP) {
          return { USD: 1, EUR: 1 / data.rates.EUR, GBP: 1 / data.rates.GBP };
        }
      } catch (error) {
        console.error(
          "Error fetching exchange rates, using fallback rates:",
          error,
        );
      }
      return FALLBACK_RATES;
    },
    staleTime: STALE_TIME,
    retry: false,
  });

  const stats = useMemo(
    () =>
      new DashboardStats(
        user,
        reportQuery.data?.summary ?? null,
        reportQuery.data?.rows ?? [],
        reportQuery.data?.total ?? 0,
      ),
    [user, reportQuery.data],
  );

  return {
    user,
    stats,
    bankAccounts: bankAccountsQuery.data ?? [],
    isBankAccountsLoading: bankAccountsQuery.isLoading,
    exchangeRates: exchangeRatesQuery.data ?? FALLBACK_RATES,
    isReportError: reportQuery.isError,
    isLoading:
      (!user && isUserLoading) ||
      reportQuery.isLoading ||
      bankAccountsQuery.isLoading,
  };
}

export type UseDashboardResult = ReturnType<typeof useDashboard>;
