import { Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowDownToLine } from "lucide-react";
import { currencyColor, currencyIcon, currencySymbol } from "@/lib/currency";
import type { User } from "@/types/auth.types";

interface Props {
  balances: NonNullable<User["balances"]>;
  exchangeRates: Record<string, number>;
}

export function BalancesCard({ balances, exchangeRates }: Props) {
  return (
    <div className="surface-card p-6">
      <h2 className="font-semibold">Your LNF Pay Balances</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {balances.length > 0 ? (
          balances.map((b) => {
            const Icon = currencyIcon(b.currency);
            const symbol = currencySymbol(b.currency);
            const color = currencyColor(b.currency);
            const isZero = parseFloat(b.balance) === 0;
            return (
              <div
                key={b.currency}
                className={`soft-tile hover-lift p-5 ${isZero ? "border-2 border-warning/40 bg-warning/5" : ""}`}
              >
                <p className="flex items-center gap-2.5 font-semibold">
                  <span className="icon-tile h-9 w-9">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  {b.currency}
                  {isZero && (
                    <span className="text-[10px] font-normal text-warning bg-warning/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" /> Empty
                    </span>
                  )}
                </p>
                <p
                  className={`mt-3 text-2xl font-bold tracking-tight ${color}`}
                >
                  {symbol}
                  {parseFloat(b.balance).toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
                <p className="text-sm text-muted-foreground">
                  Available Balance
                </p>
                {b.currency !== "USD" && (
                  <p className="text-[11px] text-muted-foreground mt-1">
                    ≈ $
                    {(
                      parseFloat(b.balance) * (exchangeRates[b.currency] ?? 1)
                    ).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    USD
                  </p>
                )}
                {isZero && (
                  <Link
                    to="/payments/deposit"
                    className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary/80"
                  >
                    <ArrowDownToLine className="h-4 w-4" /> Deposit Now
                  </Link>
                )}
              </div>
            );
          })
        ) : (
          <div className="col-span-3 text-center py-8 text-muted-foreground">
            No balances available
          </div>
        )}
      </div>
    </div>
  );
}
