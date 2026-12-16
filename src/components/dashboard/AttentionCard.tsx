import { Link } from "@tanstack/react-router";
import { AlertCircle, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import type { DashboardStats } from "@/models/dashboard-stats.model";

export function AttentionCard({ stats }: { stats: DashboardStats }) {
  const pendingTransfer = stats.pendingTransfer;
  return (
    <div className="surface-card p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">
          Items Need Your Attention
          {stats.alertCount > 0 && (
            <span className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-xs font-bold text-primary-foreground">
              {stats.alertCount}
            </span>
          )}
        </h2>
      </div>
      <div className="mt-4 space-y-4">
        {/* ✅ Pending Transfer */}
        {pendingTransfer && (
          <div className="flex gap-3 soft-tile p-4 border-2 border-warning/30 bg-warning/5">
            <span className="icon-tile h-10 w-10 shrink-0 text-warning">
              <Clock className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold">
                Payment awaiting confirmation
              </p>
              <p className="text-xs text-muted-foreground">
                {pendingTransfer.description || "Pending transfer"} •{" "}
                {pendingTransfer.currency}{" "}
                {parseFloat(pendingTransfer.amount).toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground">
                To:{" "}
                {pendingTransfer.toUser || `User #${pendingTransfer.toUserId}`}
              </p>
              <Link
                to="/transactions"
                className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary/80"
              >
                Review Payment →
              </Link>
            </div>
          </div>
        )}

        {/* ✅ Zero Balance Alert */}
        {stats.hasZeroBalance && (
          <div className="flex gap-3 soft-tile p-4 border-2 border-warning/30 bg-warning/5">
            <span className="icon-tile h-10 w-10 shrink-0 text-warning">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold">Zero balance accounts</p>
              <p className="text-xs text-muted-foreground">
                {stats.zeroBalances.map((b) => b.currency).join(", ")} accounts
                have zero balance
              </p>
              <Link
                to="/payments/deposit"
                className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary/80"
              >
                Deposit Funds →
              </Link>
            </div>
          </div>
        )}

        {/* ✅ Profile Incomplete */}
        {!stats.isProfileComplete && (
          <div className="flex gap-3 soft-tile p-4 border-2 border-warning/30 bg-warning/5">
            <span className="icon-tile h-10 w-10 shrink-0 text-warning">
              <AlertCircle className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold">Complete your profile</p>
              <p className="text-xs text-muted-foreground">
                Add your company details to improve your LNF Pay experience.
              </p>
              <Link
                to="/administration"
                hash="profile"
                className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary/80"
              >
                Complete Profile →
              </Link>
            </div>
          </div>
        )}

        {/* ✅ No pending items */}
        {!pendingTransfer &&
          !stats.hasZeroBalance &&
          stats.isProfileComplete && (
            <div className="flex gap-3 soft-tile p-4 border-2 border-success/30 bg-success/5">
              <span className="icon-tile h-10 w-10 shrink-0 text-success">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold">All caught up!</p>
                <p className="text-xs text-muted-foreground">
                  No pending items require your attention.
                </p>
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
