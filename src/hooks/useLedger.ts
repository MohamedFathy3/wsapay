// src/hooks/useLedger.ts
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useApp } from "@/contexts/AppContext";
import { transactionService } from "@/services/transaction.service";
import { Ledger } from "@/models/ledger.model";

const MAX_ROWS = 1000;

/** 🪝 كل معاملات العضو + كشف الحساب بعملة معينة (الرصيد الجاري بيتحسب من الرصيد الحالي) */
export function useLedger(currency: string) {
  const { user } = useApp();

  const query = useQuery({
    queryKey: ["ledger", user?.id],
    queryFn: async () => {
      const res = await transactionService.getTransactions({
        perPage: MAX_ROWS,
        page: 1,
      });
      return res.data ?? [];
    },
    enabled: !!user?.id,
    staleTime: 30_000,
  });

  const currentBalance = parseFloat(
    user?.balances?.find((b) => b.currency === currency)?.balance ?? "0",
  );

  const ledger = useMemo(
    () => new Ledger(query.data ?? [], currency, currentBalance),
    [query.data, currency, currentBalance],
  );

  return {
    ledger,
    currentBalance,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
