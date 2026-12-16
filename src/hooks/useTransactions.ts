// src/hooks/useTransactions.ts
import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { transactionService, type TransactionFilterParams } from "@/services/transaction.service";
import { TransactionModel } from "@/models/transaction.model";
import { TransactionExporter } from "@/lib/transaction-exporter";
import { useDebouncedValue } from "./useDebouncedValue";
import { usePageForFilters } from "./usePageForFilters";

const PER_PAGE = 10;

/**
 * 🪝 كل منطق صفحة Transactions: الفلاتر، الـ query، الـ pagination والتصدير.
 * الصفحة نفسها بتعرض بس.
 */
export function useTransactions() {
  const [search, setSearch] = useState("");
  const [searchField, setSearchField] = useState("user_name");
  const [type, setType] = useState("");
  const [currency, setCurrency] = useState("");
  const [status, setStatus] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  const debouncedSearch = useDebouncedValue(search, 500);

  const filters = useMemo<TransactionFilterParams>(() => {
    const result: TransactionFilterParams = {};
    if (debouncedSearch) result[searchField] = debouncedSearch;
    if (type) result.type = type;
    if (currency) result.currency = currency;
    if (status) result.status = status;
    return result;
  }, [debouncedSearch, searchField, type, currency, status]);

  const [page, setPage] = usePageForFilters(JSON.stringify(filters));

  const query = useQuery({
    queryKey: ["transactions", { filters, page, perPage: PER_PAGE }],
    queryFn: () => transactionService.getTransactions({ filters, perPage: PER_PAGE, page }),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  const transactions = useMemo(
    () => TransactionModel.fromList(query.data?.data ?? []),
    [query.data],
  );
  const totalPages = query.data?.meta.last_page ?? 1;
  const totalItems = query.data?.meta.total ?? 0;

  const hasFilters = Boolean(search || type || currency || status);
  const activeFiltersCount = [search, type, currency, status].filter(Boolean).length;

  const clearFilters = () => {
    setSearch("");
    setSearchField("user_name");
    setType("");
    setCurrency("");
    setStatus("");
  };

  const goToPage = (next: number) => {
    if (next >= 1 && next <= totalPages) setPage(next);
  };

  /** بيصدّر كل المعاملات المطابقة للفلاتر الحالية (مش بس الصفحة الظاهرة) */
  const exportStatement = async () => {
    try {
      setIsExporting(true);
      const response = await transactionService.getTransactions({
        filters,
        perPage: totalItems > 0 ? totalItems : 1000,
        page: 1,
      });
      if (!response.data || response.data.length === 0) {
        toast.error("No transactions to export");
        return;
      }
      TransactionExporter.download(TransactionModel.fromList(response.data));
      const count = response.data.length;
      toast.success(`Exported ${count} transaction${count > 1 ? "s" : ""}`);
    } catch (error) {
      console.error("Error exporting transactions:", error);
      toast.error("Failed to export transactions");
    } finally {
      setIsExporting(false);
    }
  };

  return {
    // data
    transactions,
    isLoading: query.isLoading,
    isError: query.isError,
    page,
    totalPages,
    totalItems,
    // filters
    search,
    setSearch,
    searchField,
    setSearchField,
    type,
    setType,
    currency,
    setCurrency,
    status,
    setStatus,
    hasFilters,
    activeFiltersCount,
    clearFilters,
    // actions
    goToPage,
    exportStatement,
    isExporting,
  };
}

export type UseTransactionsResult = ReturnType<typeof useTransactions>;
