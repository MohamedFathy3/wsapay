import type { DashboardStats } from "@/models/dashboard-stats.model";

interface Props {
  stats: DashboardStats;
  isError: boolean;
}

export function MonthSummaryCard({ stats, isError }: Props) {
  return (
    <div className="surface-card p-6">
      <h2 className="font-semibold">
        This Month{" "}
        <span className="text-sm font-normal text-muted-foreground">
          ({stats.monthLabel})
        </span>
      </h2>
      {isError && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          Could not refresh report data. Showing recent account activity where
          available.
        </p>
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        {[
          [
            "Money Received",
            `$${stats.totalReceived.toFixed(2)}`,
            "text-success",
          ],
          ["Money Sent", `$${stats.totalSent.toFixed(2)}`, "text-destructive"],
          ["Pending", String(stats.pendingCount), "text-warning"],
          ["Transactions", String(stats.totalTransactions), "text-primary"],
        ].map(([label, value, tone]) => (
          <div key={label} className="soft-tile p-4">
            <p className={`text-xs font-semibold ${tone}`}>{label}</p>
            <p className="mt-1 text-xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {/* ✅ الشارت بقى شغال على summary.daily (مش monthly اللي مش موجود في الـ API) */}
      <div className="mt-6 flex h-40 items-end gap-1.5">
        {stats.chartData.length > 0 ? (
          stats.chartData.map((d, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-[image:var(--gradient-primary)] opacity-85"
              style={{ height: `${(d.transactions / stats.chartMax) * 100}%` }}
              title={`${d.day_name} ${d.day}: ${d.transactions} transfers ($${d.total_amount})`}
            />
          ))
        ) : (
          <div className="w-full text-center text-muted-foreground text-xs pt-8">
            No transfer data available for chart
          </div>
        )}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        {stats.chartData.length > 0 ? (
          stats.chartData.map((d, i) => <span key={i}>{d.day}</span>)
        ) : (
          <>
            <span>No Data</span>
          </>
        )}
      </div>
    </div>
  );
}
