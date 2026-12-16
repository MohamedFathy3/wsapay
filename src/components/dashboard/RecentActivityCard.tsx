import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { StatusPill } from "@/components/wsa/StatusPill";
import { currencySymbol } from "@/lib/currency";
import { DashboardStats } from "@/models/dashboard-stats.model";
import type { User } from "@/types/auth.types";

export function RecentActivityCard({
  transactions,
}: {
  transactions: NonNullable<User["lastTransactions"]>;
}) {
  return (
    <div className="surface-card p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Recent Activity</h2>
        <Link
          to="/transactions"
          className="flex items-center gap-1 text-sm font-semibold text-primary"
        >
          View All Transactions <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      {transactions.length > 0 ? (
        <table className="mt-4 w-full text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr className="border-b border-border/40 text-left">
              <th className="pb-2 font-medium">Date</th>
              <th className="pb-2 font-medium">Description</th>
              <th className="pb-2 font-medium">Amount</th>
              <th className="pb-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.slice(0, 5).map((t) => {
              const symbol = currencySymbol(t.currency);

              const { sign, colorClass } = DashboardStats.direction(t.type);

              return (
                <tr
                  key={t.id}
                  className="border-b border-border/40 last:border-0"
                >
                  <td className="py-3 text-muted-foreground text-xs">
                    {new Date(t.createdAt).toLocaleDateString("en-US", {
                      day: "2-digit",
                      month: "short",
                    })}
                  </td>
                  <td className="py-3 font-medium text-xs truncate max-w-[120px]">
                    {t.description || t.type}
                  </td>
                  <td className={`py-3 text-xs font-bold ${colorClass}`}>
                    {sign}
                    {symbol}
                    {parseFloat(t.amount).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td className="py-3">
                    <StatusPill
                      status={
                        t.status ||
                        (t.type === "add" ? "Completed" : "Processing")
                      }
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <div className="mt-4 text-center py-8 text-muted-foreground">
          No recent transactions
        </div>
      )}
    </div>
  );
}
