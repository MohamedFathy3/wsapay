import { Link } from "@tanstack/react-router";
import { ArrowRight, Landmark, FileText } from "lucide-react";
import type { User } from "@/types/auth.types";

interface Props {
  balances: NonNullable<User["balances"]>;
}

/** أرصدة العملات (كل عملة منفصلة) + أزرار الإجراءات الرئيسية */
export function BalanceActions({ balances }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex flex-wrap gap-4">
        {balances.length > 0 ? (
          balances.map((b) => (
            <div key={b.currency} className="min-w-[250px] calm-note px-5 py-4">
              <p className="text-sm text-foreground/80">{b.currency} balance</p>
              <p className="mt-1 text-[28px] font-bold leading-tight tracking-tight">
                {b.currency}{" "}
                {parseFloat(b.balance).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
          ))
        ) : (
          <div className="calm-note px-5 py-4 text-sm text-muted-foreground">
            No balances yet. Balances are credited by LNF after confirmed bank
            receipt.
          </div>
        )}
      </div>

      <div className="ml-auto flex flex-wrap gap-3">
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
    </div>
  );
}
