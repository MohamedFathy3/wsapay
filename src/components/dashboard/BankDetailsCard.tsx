import { Download, Loader2, ShieldAlert } from "lucide-react";
import type { BankAccount } from "@/services/setting.service";

interface Props {
  bankAccounts: readonly BankAccount[];
  isLoading: boolean;
}

export function BankDetailsCard({ bankAccounts, isLoading }: Props) {
  return (
    <div className="mt-6 surface-card p-6">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <h2 className="font-semibold">
            LNF Pay Bank Account Details{" "}
            <span className="text-sm font-normal text-muted-foreground">
              (For Deposits)
            </span>
          </h2>
          <p className="text-sm text-muted-foreground">
            Use the bank details below to fund your LNF Pay account.
          </p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-semibold hover:bg-secondary/80">
            <Download className="h-4 w-4" /> Download Details
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : bankAccounts.length > 0 ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {bankAccounts.map((account) => {
            const iban = (account as BankAccount & { iban?: string | null })
              .iban;
            return (
              <div
                key={account.id}
                className="rounded-xl bg-secondary/60 p-4 border border-border/40"
              >
                <p className="font-semibold text-sm">{account.accountName}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {account.bankName || "N/A"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {account.bankCountry}
                </p>
                {account.accountNumber && (
                  <p className="text-xs font-mono mt-2">
                    Account: {account.accountNumber}
                  </p>
                )}
                {account.swift && (
                  <p className="text-xs font-mono">SWIFT: {account.swift}</p>
                )}
                {iban && <p className="text-xs font-mono">IBAN: {iban}</p>}
                <div className="mt-2 flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${
                      account.active
                        ? "bg-success-soft text-success"
                        : "bg-destructive/10 text-destructive"
                    }`}
                  >
                    {account.active ? "Active" : "Inactive"}
                  </span>
                  <span className="text-xs text-muted-foreground capitalize">
                    {account.accountType}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 text-center py-8 text-muted-foreground">
          No bank accounts available
        </div>
      )}

      <p className="mt-5 flex items-center gap-2 rounded-xl bg-warning-soft p-4 text-sm">
        <ShieldAlert className="h-5 w-5 text-warning" />
        Only transfer funds from bank accounts in your company's name.
        Third-party payments or cash deposits are not accepted.
      </p>
    </div>
  );
}
