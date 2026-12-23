import {
  createFileRoute,
  redirect,
  useRouterState,
} from "@tanstack/react-router";
import { Download, FileText, Info, Loader2, Printer, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/wsa/AppShell";
import { Pagination } from "@/components/wsa/Pagination";
import { useApp } from "@/contexts/AppContext";
import { useLedger } from "@/hooks/useLedger";
import { Ledger, type LedgerEntry } from "@/models/ledger.model";
import { transactionService } from "@/services/transaction.service";
import { printStatement } from "@/lib/statement-pdf";

export const Route = createFileRoute("/transactions")({
  head: () => ({
    meta: [
      { title: "Statements — LNF Pay" },
      {
        name: "description",
        content:
          "Review all LNF Pay transactions: sent payments, received payments, deposits and withdrawals.",
      },
      { property: "og:title", content: "Statements — LNF Pay" },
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
  title: "Statements",
  items: [
    { label: "Statement", to: "/transactions", hash: "#statement" },
    { label: "Transaction", to: "/transactions", hash: "#transaction" },
    { label: "Invoice", to: "/transactions", hash: "#invoice" },
    { label: "Sent to", to: "/transactions", hash: "#sent" },
    { label: "Received from", to: "/transactions", hash: "#received" },
  ],
};

type Mode = "statement" | "transaction" | "invoice" | "sent" | "received";
const MODES: Mode[] = [
  "statement",
  "transaction",
  "invoice",
  "sent",
  "received",
];
const SEARCH_HINT: Record<Mode, string> = {
  statement: "Search company or reference",
  transaction: "Search by reference or ID",
  invoice: "Search by invoice number",
  sent: "Search payee",
  received: "Search payer",
};
const PAGE_SIZE = 25;

const FIELD = "h-12 calm-input px-4 text-[15px]  ";

const csvCell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

function modeFilter(mode: Mode, e: LedgerEntry): boolean {
  if (mode === "sent") return e.kind === "sent";
  if (mode === "received") return e.kind === "received";
  if (mode === "invoice") return e.invoiceNumber !== null;
  return true;
}

function Transactions() {
  const { user } = useApp();
  const hash = useRouterState({ select: (s) => s.location.hash }).replace(
    /^#/,
    "",
  );
  const mode: Mode = (MODES as string[]).includes(hash)
    ? (hash as Mode)
    : "statement";

  const currencies = (user?.balances ?? []).map((b) => b.currency);
  const [currencyChoice, setCurrency] = useState<string | null>(null);
  const currency = currencyChoice ?? currencies[0] ?? "USD";
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { ledger, currentBalance, isLoading, isError } = useLedger(currency);

  useEffect(() => {
    if (isError) toast.error("Failed to load your statement");
  }, [isError]);

  // أي تغيير في الفلاتر يرجّعنا لأول صفحة
  useEffect(() => setPage(1), [mode, currency, from, to, search]);

  const fromDate = from ? new Date(from) : null;
  const toDate = to ? new Date(to) : null;

  const inPeriod = useMemo(
    () => ledger.between(fromDate, toDate),
    [ledger, from, to],
  ); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = useMemo(
    () =>
      inPeriod.filter(
        (e) => modeFilter(mode, e) && (!search || e.matches(search)),
      ),
    [inPeriod, mode, search],
  );
  const summary = Ledger.summarize(inPeriod);
  const opening = ledger.openingFor(fromDate);
  const closing = ledger.closingFor(toDate, currentBalance);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const exportCsv = () => {
    const lines = [
      ["Date", "Type", "Company / Reference", "Debit", "Credit", "Balance"]
        .map(csvCell)
        .join(","),
      ...rows.map((e) =>
        [
          e.formattedDate,
          e.label,
          e.companyReference,
          e.debit ? Ledger.format(e.debit) : "",
          e.credit ? Ledger.format(e.credit) : "",
          Ledger.format(e.balance),
        ]
          .map(csvCell)
          .join(","),
      ),
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `LNF-statement-${currency}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell sidebar={SIDEBAR}>
      <h1 className="text-[34px] font-bold leading-tight tracking-tight text-brand-ink">
        Statements
      </h1>
      <p className="mt-1 text-foreground/80">
        Review your balance, payments sent and received, and bank credits.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3 print:hidden">
        <select
          aria-label="Currency"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className={`${FIELD} w-32`}
        >
          {(currencies.length ? currencies : [currency]).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm font-medium">
          From
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className={FIELD}
          />
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          To
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className={FIELD}
          />
        </label>
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={SEARCH_HINT[mode]}
            className={`${FIELD} w-full pl-12`}
          />
        </div>
        <button
          onClick={exportCsv}
          disabled={rows.length === 0}
          className="inline-flex h-12 items-center gap-2 calm-btn-soft px-5 text-[15px] font-semibold  disabled:opacity-50"
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
        <button
          onClick={() =>
            printStatement({
              companyName: user?.displayName || user?.name || "Member",
              memberId: user?.id ? `LNF-${user.id}` : "",
              userId: user?.id ?? "",
              city: user?.city,
              country: user?.country?.name,
              currency,
              from: fromDate,
              to: toDate,
              opening,
              entries: inPeriod,
            }).catch((e: unknown) =>
              toast.error(e instanceof Error ? e.message : "Could not open the statement"),
            )
          }
          className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-5 text-[15px] font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <Printer className="h-4 w-4" /> Download PDF
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-10 gap-y-2 calm-note px-6 py-4">
        <div className="flex items-baseline gap-3">
          <span className="font-semibold">Opening balance</span>
          <span className="text-2xl font-bold text-primary">
            {currency} {Ledger.format(opening)}
          </span>
        </div>
        <span className="hidden h-8 w-px bg-border md:block" />
        <div className="flex items-baseline gap-3">
          <span className="font-semibold">Closing balance</span>
          <span className="text-2xl font-bold text-primary">
            {currency} {Ledger.format(closing)}
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="mt-5 overflow-x-auto calm-card">
            <table className="w-full text-[15px]">
              <thead className="bg-secondary/70 text-left">
                <tr>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">
                    Company / Reference
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">Debit</th>
                  <th className="px-4 py-3 text-right font-semibold">Credit</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Balance
                  </th>
                  <th className="no-print px-4 py-3 text-right font-semibold">
                    Receipt
                  </th>
                </tr>
              </thead>
              <tbody>
                {pageRows.length > 0 ? (
                  pageRows.map((e) => (
                    <tr key={e.id} className="calm-row">
                      <td className="whitespace-nowrap px-4 py-3">
                        {e.formattedDate}
                      </td>
                      <td className="px-4 py-3">
                        {e.label}
                        {!e.isApproved && (
                          <span className="ml-2 rounded bg-secondary px-2 py-0.5 text-xs capitalize text-muted-foreground">
                            {e.status}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">{e.companyReference}</td>
                      <td className="px-4 py-3 text-right">
                        {e.debit ? Ledger.format(e.debit) : "–"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {e.credit ? Ledger.format(e.credit) : "–"}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">
                        {Ledger.format(e.balance)}
                      </td>
                      <td className="no-print px-4 py-3 text-right">
                        <ReceiptButton id={e.id} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-12 text-center text-muted-foreground"
                    >
                      No entries for this selection.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            variant="compact"
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            summary={`Showing ${pageRows.length} of ${rows.length} entries`}
          />
        </>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {[
          ["Payments sent", summary.sent],
          ["Payments received", summary.received],
          ["Bank credits", summary.bankCredits],
        ].map(([label, value]) => (
          <div key={label as string} className="calm-card px-5 py-4">
            <p className="text-sm text-foreground/80">{label}</p>
            <p className="text-2xl font-bold">
              {currency} {Ledger.format(value as number)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center gap-3 calm-note px-5 py-3.5 text-sm">
        <Info className="h-5 w-5 shrink-0 text-primary" />
        Bank credits and settled returns are shown separately from payments
        between members.
      </div>
    </AppShell>
  );
}

/** 🧾 زرار تحميل إيصال المعاملة PDF */
function ReceiptButton({ id }: { id: number }) {
  const [busy, setBusy] = useState(false);

  const download = async () => {
    setBusy(true);
    try {
      const blob = await transactionService.downloadReceipt(id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `receipt-${id}.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error("The receipt could not be downloaded. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={download}
      disabled={busy}
      aria-label={`Download receipt for transaction ${id}`}
      className="inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-primary hover:bg-primary/10 disabled:opacity-50"
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
      PDF
    </button>
  );
}
