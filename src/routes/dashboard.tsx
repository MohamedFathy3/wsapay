import { createFileRoute, redirect } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { AppShell } from "@/components/wsa/AppShell";
import { AttentionCard } from "@/components/dashboard/AttentionCard";
import { BalancesCard } from "@/components/dashboard/BalancesCard";
import { BankDetailsCard } from "@/components/dashboard/BankDetailsCard";
import { MonthSummaryCard } from "@/components/dashboard/MonthSummaryCard";
import { PartnersCard } from "@/components/dashboard/PartnersCard";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { RecentActivityCard } from "@/components/dashboard/RecentActivityCard";
import { WelcomeHeader } from "@/components/dashboard/WelcomeHeader";
import { useDashboard } from "@/hooks/useDashboard";

export const Route = createFileRoute("/dashboard")({
  // ✅ حماية الصفحة: لو مفيش توكن، حول للصفحة الرئيسية (Login)
  beforeLoad: async () => {
    const { tokenService } = await import("@/services/token.service");
    const token = tokenService.getToken();
    if (!token) {
      throw redirect({
        to: "/",
      });
    }
  },
  component: Dashboard,
});

function Dashboard() {
  const d = useDashboard();

  if (d.isLoading) {
    return (
      <AppShell>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <WelcomeHeader user={d.user} />

      <div className="mt-8">
        <BalancesCard
          balances={d.stats.balances}
          exchangeRates={d.exchangeRates}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <QuickActions />
        <MonthSummaryCard stats={d.stats} isError={d.isReportError} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr_1fr]">
        <RecentActivityCard transactions={d.user?.lastTransactions ?? []} />
        <AttentionCard stats={d.stats} />
        <PartnersCard partners={d.user?.Partners ?? []} />
      </div>

      <BankDetailsCard
        bankAccounts={d.bankAccounts}
        isLoading={d.isBankAccountsLoading}
      />
    </AppShell>
  );
}

export { StatusPill } from "@/components/wsa/StatusPill";
