import { Link } from "@tanstack/react-router";
import { ArrowDownToLine, Plus } from "lucide-react";
import type { User } from "@/types/auth.types";

export function WelcomeHeader({ user }: { user: User | null }) {
  const userName = user?.name || "User";
  const companyName = user?.displayName || user?.email_company || "Company";
  const memberId = user?.id
    ? `LNF${String(user.id).padStart(6, "0")}`
    : "LNF000000";
  const status = user?.status || "active";
  return (
    <div className="flex flex-wrap items-start gap-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {userName}</h1>
        <p className="mt-1 text-lg font-semibold text-foreground/80">
          {companyName}
        </p>
        <p className="text-sm text-muted-foreground">
          LNF Member ID: {memberId}
        </p>
        <span
          className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
            status === "approved" || status === "active"
              ? "bg-success-soft text-success"
              : "bg-warning-soft text-warning"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              status === "approved" || status === "active"
                ? "bg-success"
                : "bg-warning"
            }`}
          />
          LNF Pay Account{" "}
          {status === "approved" || status === "active" ? "Active" : "Pending"}
        </span>
      </div>
      <div className="ml-auto flex flex-wrap gap-3">
        <Link
          to="/payments/send"
          className="gradient-primary flex h-12 items-center gap-2 rounded-lg px-5 text-sm font-semibold text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> Make a Payment
        </Link>
        <Link
          to="/payments/deposit"
          className="flex h-12 items-center gap-2 rounded-lg bg-primary/10 px-5 text-sm font-semibold text-primary"
        >
          <ArrowDownToLine className="h-4 w-4" /> Deposit Funds
        </Link>
      </div>
    </div>
  );
}
