import { createFileRoute, redirect, useRouterState } from "@tanstack/react-router";
import { Download, Loader2, Filter } from "lucide-react";
import { useEffect } from "react";
import { AppShell } from "@/components/wsa/AppShell";
import { Pagination } from "@/components/wsa/Pagination";
import { TransactionFiltersBar } from "@/components/transactions/TransactionFiltersBar";
import { TransactionsTable } from "@/components/transactions/TransactionsTable";
import { useTransactions } from "@/hooks/useTransactions";
import { toast } from "sonner";

export const Route = createFileRoute("/transactions")({
  head: () => ({
    meta: [
      { title: "Transactions — LNF Pay" },
      {
        name: "description",
        content:
          "Review all LNF Pay transactions: sent payments, received payments, deposits and withdrawals.",
      },
      { property: "og:title", content: "Transactions — LNF Pay" },
      {
        property: "og:description",
        content: "Full transaction history across USD, EUR and GBP accounts.",
      },
    ],
  }),
  beforeLoad: async () => {
    const { tokenService } = await import("@/services/token.service");
    const token = tokenService.getToken();
    // لو مفيش توكن، طير المستخدم للصفحة الرئيسية
    if (!token) {
      throw redirect({
        to: "/",
      });
    }
  },
  component: Transactions,
});

const SIDEBAR = {
  title: "TRANSACTIONS",
  items: [
    { label: "All Transactions", to: "/transactions", hash: "#all" },
    { label: "Deposits", to: "/transactions", hash: "#deposits" },
    { label: "Withdrawals", to: "/transactions", hash: "#withdrawals" },
    { label: "Transfers", to: "/transactions", hash: "#transfers" },
  ],
};

const HASH_TO_TYPE: Record<string, string> = {
  all: "",
  deposits: "add",
  withdrawals: "withdraw",
  transfers: "transfer",
};

function Transactions() {
  const tx = useTransactions();
  const { setType } = tx;
  const hash = useRouterState({ select: (s) => s.location.hash });

  // ✅ التنقل من السايدبار بيغيّر فلتر النوع
  useEffect(() => {
    setType(HASH_TO_TYPE[hash.replace(/^#/, "")] ?? "");
  }, [hash, setType]);

  useEffect(() => {
    if (tx.isError) toast.error("Failed to load transactions");
  }, [tx.isError]);

  return (
    <AppShell sidebar={SIDEBAR}>
      <div className="flex flex-wrap items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold">Transactions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            All payments, deposits and withdrawals across your LNF Pay accounts.
          </p>
        </div>
        <button
          onClick={tx.exportStatement}
          disabled={tx.isExporting}
          className="ml-auto flex items-center gap-2 rounded-lg bg-secondary px-4 py-2.5 text-sm font-semibold hover:bg-secondary/80 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {tx.isExporting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Exporting...
            </>
          ) : (
            <>
              <Download className="h-4 w-4" /> Export Statement
            </>
          )}
        </button>
      </div>

      <div className="mt-6 surface-card p-6">
        <TransactionFiltersBar {...tx} />

        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {tx.transactions.length} of {tx.totalItems} transactions
            {tx.activeFiltersCount > 0 && (
              <span className="ml-2 inline-flex items-center gap-1">
                <Filter className="h-3 w-3" />
                {tx.activeFiltersCount} filter{tx.activeFiltersCount > 1 ? "s" : ""} active
              </span>
            )}
          </span>
          <span>
            Page {tx.page} of {tx.totalPages}
          </span>
        </div>

        {tx.isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <TransactionsTable
              transactions={tx.transactions}
              emptyMessage={
                tx.hasFilters
                  ? "No transactions found matching your filters"
                  : "No transactions available"
              }
            />
            <Pagination page={tx.page} totalPages={tx.totalPages} onPageChange={tx.goToPage} />
          </>
        )}
      </div>
    </AppShell>
  );
}
