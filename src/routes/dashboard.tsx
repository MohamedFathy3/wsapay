import { createFileRoute, redirect } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { AppShell } from "@/components/wsa/AppShell";
import { ActivityCharts } from "@/components/dashboard/ActivityCharts";
import { BalanceActions } from "@/components/dashboard/BalanceActions";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { StatTiles } from "@/components/dashboard/StatTiles";
import { PERIOD_OPTIONS, useDashboard } from "@/hooks/useDashboard";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [{ title: "Home — LNF Pay" }],
  }),
  beforeLoad: async () => {
    const { tokenService } = await import("@/services/token.service");
    if (!tokenService.getToken()) throw redirect({ to: "/" });
  },
  component: Dashboard,
});

const SELECT = "h-11 calm-input px-3 text-sm  ";

function Dashboard() {
  const d = useDashboard();
  const firstName = (
    d.user?.first_name_administrator ||
    d.user?.name ||
    ""
  ).split(" ")[0];

  return (
    <AppShell>
      <h1 className="text-[34px] font-bold leading-tight tracking-tight text-brand-ink">
        Account overview
      </h1>
      <p className="mt-1 text-foreground/80">
        Welcome back{firstName ? `, ${firstName}` : ""}.
      </p>

      <div className="mt-6">
        <BalanceActions balances={d.balances} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <label className="flex items-center gap-3 text-sm font-medium">
          Period
          <select
            value={d.period}
            onChange={(e) => d.setPeriod(e.target.value as typeof d.period)}
            className={SELECT}
          >
            {PERIOD_OPTIONS.map((p) => (
              <option key={p.key} value={p.key}>
                {p.label()}
              </option>
            ))}
          </select>
        </label>
        {d.currencies.length > 0 && (
          <label className="flex items-center gap-3 text-sm font-medium">
            Currency
            <select
              value={d.currency}
              onChange={(e) => d.setCurrency(e.target.value)}
              className={SELECT}
            >
              {d.currencies.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        )}
        <span className="text-sm text-muted-foreground">
          Statistics for the selected currency and period
        </span>
      </div>

      {d.isError && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          Could not load your activity. Please refresh the page.
        </p>
      )}

      <div className="mt-5">
        <StatTiles summary={d.summary} currency={d.currency} />
      </div>

      <div className="mt-5">
        <ActivityCharts
          entries={d.entries}
          payments={d.payments}
          currency={d.currency}
          openingBalance={d.opening}
        />
      </div>

      <div className="mt-8">
        <RecentActivity entries={d.recent} currency={d.currency} />
      </div>

      <div className="mt-6 flex items-center gap-3 calm-note px-5 py-3.5 text-sm">
        <Info className="h-5 w-5 shrink-0 text-primary" />
        Balances are credited by LNF after confirmed bank receipt.
      </div>
    </AppShell>
  );
}

export { StatusPill } from "@/components/wsa/StatusPill";
