import { Link } from "@tanstack/react-router";
import { ArrowRight, Landmark, FileText } from "lucide-react";
import type { User } from "@/types/auth.types";

interface Props {
  balances: NonNullable<User["balances"]>;
}

const money = (v: string) =>
  parseFloat(v || "0").toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// عدد الأعمدة على قد عدد العملات، عشان الكروت تملا الصف دايمًا
const COLS: Record<number, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
};

function Actions({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <Link
        to="/payments/send"
        className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
      >
        <ArrowRight className="h-4 w-4" /> Make a payment
      </Link>
      <Link
        to="/transactions"
        className="inline-flex h-12 items-center gap-2 calm-btn-soft px-5 text-sm font-semibold "
      >
        <FileText className="h-4 w-4" /> View statement
      </Link>
      <Link
        to="/bank-instructions"
        className="inline-flex h-12 items-center gap-2 calm-btn-soft px-5 text-sm font-semibold "
      >
        <Landmark className="h-4 w-4" /> LNF bank instructions
      </Link>
    </div>
  );
}

function BalanceCard({ currency, balance, large = false }: { currency: string; balance: string; large?: boolean }) {
  return (
    <div>
      <p className="flex items-center gap-2 text-sm text-foreground/80">
        <span className="rounded-md bg-primary/15 px-2 py-0.5 text-xs font-bold tracking-wide text-primary">
          {currency}
        </span>
        Available balance
      </p>
      <p
        className={`mt-2 font-bold leading-tight tracking-tight tabular-nums ${
          large ? "text-[34px]" : "text-[28px]"
        }`}
      >
        {currency} {money(balance)}
      </p>
    </div>
  );
}

/**
 * أرصدة العملات + أزرار الإجراءات.
 * عملة واحدة: كارت واحد عريض والأزرار جواه. 2 أو 3: كروت بنفس العرض تملا الصف.
 */
export function BalanceActions({ balances }: Props) {
  if (balances.length === 0) {
    return (
      <div className="calm-note flex flex-wrap items-center gap-4 px-5 py-5">
        <p className="text-sm text-muted-foreground">
          No balances yet. Balances are credited by LNF after confirmed bank receipt.
        </p>
        <Actions className="ml-auto" />
      </div>
    );
  }

  if (balances.length === 1) {
    const [only] = balances;
    return (
      <div className="calm-note flex flex-wrap items-center gap-x-8 gap-y-5 px-6 py-6">
        <BalanceCard currency={only!.currency} balance={only!.balance} large />
        <Actions className="ml-auto" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className={`grid grid-cols-1 gap-4 ${COLS[balances.length] ?? COLS[3]}`}>
        {balances.map((b) => (
          <div key={b.currency} className="calm-note px-5 py-5">
            <BalanceCard currency={b.currency} balance={b.balance} />
          </div>
        ))}
      </div>
      <Actions className="justify-end" />
    </div>
  );
}
