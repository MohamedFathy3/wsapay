import { ArrowLeft, ArrowRight } from "lucide-react";
import { StatusPill } from "@/components/wsa/StatusPill";
import type { TransactionModel } from "@/models/transaction.model";

function FromTo({ transaction }: { transaction: TransactionModel }) {
  const { direction, text } = transaction.fromTo;
  if (!direction) return <span className="text-muted-foreground">—</span>;

  return (
    <div className={`flex items-center gap-1 ${transaction.colorClass}`}>
      {direction === "out" ? <ArrowRight className="h-3 w-3" /> : <ArrowLeft className="h-3 w-3" />}
      <span>{text}</span>
    </div>
  );
}

interface Props {
  transactions: readonly TransactionModel[];
  emptyMessage: string;
}

export function TransactionsTable({ transactions, emptyMessage }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="mt-4 w-full text-sm">
        <thead className="text-xs text-muted-foreground">
          <tr className="border-b border-border/40 text-left">
            <th className="pb-2 font-medium">Date</th>
            <th className="pb-2 font-medium">User</th>
            <th className="pb-2 font-medium">Type</th>
            <th className="pb-2 font-medium">From / To</th>
            <th className="pb-2 font-medium">Description</th>
            <th className="pb-2 font-medium text-right">Amount</th>
            <th className="pb-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length > 0 ? (
            transactions.map((t) => (
              <tr
                key={t.id}
                className="border-b border-border/40 last:border-0 hover:bg-secondary/30 transition-colors"
              >
                <td className="py-3 text-muted-foreground whitespace-nowrap">{t.formattedDate}</td>
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {t.userInitial}
                    </span>
                    <span className="font-medium">{t.userName}</span>
                  </div>
                </td>
                <td className="py-3">
                  <span className={`inline-flex items-center gap-1 font-semibold ${t.colorClass}`}>
                    <span>{t.typeIcon}</span>
                    {t.typeLabel}
                  </span>
                </td>
                <td className="py-3">
                  <FromTo transaction={t} />
                </td>
                <td className="py-3 max-w-xs">
                  <span className="truncate block" title={t.raw.description}>
                    {t.description}
                  </span>
                </td>
                <td className={`py-3 text-right font-bold ${t.colorClass}`}>
                  {t.amountSign}
                  {t.formattedAmount}
                </td>
                <td className="py-3">
                  <StatusPill status={t.status} />
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={7} className="py-12 text-center text-muted-foreground">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
