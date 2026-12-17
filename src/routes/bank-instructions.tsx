import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Download, Info, Loader2 } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/wsa/AppShell";
import { useApp } from "@/contexts/AppContext";
import { settingService, type BankAccount } from "@/services/setting.service";

export const Route = createFileRoute("/bank-instructions")({
  head: () => ({ meta: [{ title: "LNF bank instructions — LNF Pay" }] }),
  beforeLoad: async () => {
    const { tokenService } = await import("@/services/token.service");
    if (!tokenService.getToken()) throw redirect({ to: "/" });
  },
  component: BankInstructions,
});

const MISSING = "Provided by LNF";

function rowsFor(
  account: BankAccount | undefined,
  reference: string,
): [string, string][] {
  const iban = (account as (BankAccount & { iban?: string | null }) | undefined)
    ?.iban;
  return [
    [
      "Account holder",
      account?.beneficiaryName || account?.accountName || MISSING,
    ],
    ["Bank name", account?.beneficiaryBank || account?.bankName || MISSING],
    ["Bank address", account?.beneficiaryBankAddress || MISSING],
    [
      "Account/IBAN",
      iban ||
        account?.beneficiaryAccountNumber ||
        account?.accountNumber ||
        MISSING,
    ],
    ["SWIFT/BIC", account?.swift || MISSING],
    ["Payment reference", reference],
  ];
}

function BankInstructions() {
  const { user } = useApp();
  const reference = user?.id ? `LNF-${user.id}` : "—";
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ["bank-instructions"],
    queryFn: () => settingService.getBankAccounts(),
    staleTime: 60_000,
  });

  const active = accounts.filter((a) => a.active);
  const account = active.find((a) => a.id === selectedId) ?? active[0];
  const rows = rowsFor(account, reference);

  const download = () => {
    const text = [
      "LNF Pay — bank instructions",
      "",
      ...rows.map(([k, v]) => `${k}: ${v}`),
      "",
      "Send the bank slip to your LNF finance contact by email.",
    ].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "lnf-pay-bank-instructions.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      <h1 className="text-[34px] font-bold leading-tight tracking-tight text-brand-ink">
        LNF bank instructions
      </h1>

      <section className="mt-6 calm-card p-6">
        {active.length > 1 && (
          <label className="mb-4 flex items-center gap-4 text-sm font-semibold text-foreground/80">
            Account
            <select
              value={account?.id ?? ""}
              onChange={(e) => setSelectedId(Number(e.target.value))}
              className="h-11 min-w-[260px] calm-input px-3 text-sm font-normal text-foreground "
            >
              {active.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.accountName} {a.bankName ? `— ${a.bankName}` : ""}
                </option>
              ))}
            </select>
          </label>
        )}

        {isLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <dl className="">
            {rows.map(([label, value], i) => (
              <div
                key={label}
                className="calm-row grid grid-cols-[220px_1fr] gap-4 rounded-lg px-4 py-3.5 text-[15px] odd:bg-secondary/40"
              >
                <dt className="font-semibold text-foreground/80">{label}</dt>
                <dd
                  className={i === rows.length - 1 ? "text-lg font-bold" : ""}
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <p className="mt-6 max-w-4xl text-[17px] leading-relaxed">
        Send the bank slip to your LNF finance contact by email. Your account
        balance is updated by LNF after the bank confirms receipt, in the same
        currency received.
      </p>

      <div className="mt-5 flex items-center gap-3 calm-note px-5 py-3.5 text-sm">
        <Info className="h-5 w-5 shrink-0 text-primary" />
        Requests to return your money are handled directly with LNF outside the
        payment platform.
      </div>

      <div className="mt-6 flex items-center gap-6">
        <button
          onClick={download}
          className="inline-flex h-12 items-center gap-2 calm-btn-soft px-5 text-sm font-semibold "
        >
          <Download className="h-4 w-4" /> Download bank instructions
        </button>
        <Link
          to="/contact"
          className="font-semibold text-primary underline underline-offset-4"
        >
          Contact LNF
        </Link>
      </div>
    </AppShell>
  );
}
