import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { useApp } from "@/contexts/AppContext";
import { extractApiError } from "@/lib/api-error";
import { walletService } from "@/services/wallet.service";

const fmt = (v: string) =>
  Number(v || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * العملات التلاتة. قفل عملة (POST /wallets/currency-status, active: 0)
 * بيخفيها من الموقع كله؛ الرصيد نفسه مش بيتمسح ويرجع لما تتفعّل تاني.
 */
export function CurrenciesSection() {
  const { user, refreshUser } = useApp();
  const currencies = user?.currencies ?? [];
  const [busy, setBusy] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);

  const save = async (currency: string, active: boolean) => {
    setBusy(currency);
    setConfirming(null);
    try {
      await walletService.setCurrencyStatus(currency, active);
      await refreshUser();
      toast.success(active ? `${currency} is turned on` : `${currency} is turned off`);
    } catch (e) {
      toast.error(extractApiError(e, `Could not update ${currency}`));
    } finally {
      setBusy(null);
    }
  };

  const toggle = (currency: string, next: boolean) => {
    if (next) return void save(currency, true);
    setConfirming(currency); // القفل محتاج تأكيد
  };

  return (
    <section className="calm-card p-6">
      <h2 className="text-2xl font-bold">Currencies</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        A currency you turn off is hidden everywhere in your account: balances, payments and
        statements. Its balance is kept and comes back when you turn it on again.
      </p>

      <ul className="mt-4 divide-y divide-border">
        {currencies.length === 0 && (
          <li className="py-4 text-muted-foreground">No currencies on this account yet.</li>
        )}
        {currencies.map((c) => (
          <li key={c.currency} className="py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-lg font-semibold">{c.currency}</p>
                <p className="text-sm text-muted-foreground">
                  Balance {c.currency} {fmt(c.balance)} ·{" "}
                  <span className={c.active ? "text-success" : "text-muted-foreground"}>
                    {c.active ? "On" : "Off"}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-3">
                {busy === c.currency && <Loader2 className="h-4 w-4 animate-spin" />}
                <Switch
                  checked={c.active}
                  disabled={busy !== null}
                  onCheckedChange={(next) => toggle(c.currency, next)}
                  aria-label={`${c.currency} ${c.active ? "on" : "off"}`}
                />
              </div>
            </div>

            {confirming === c.currency && (
              <div
                role="alert"
                className="mt-3 rounded-lg border border-border bg-secondary/60 p-4 text-sm"
              >
                <p className="font-semibold">Turn off {c.currency}?</p>
                <p className="mt-1 text-muted-foreground">
                  {c.currency} will disappear from your balances, payments and statements.
                  {Number(c.balance) > 0 &&
                    ` Your ${c.currency} ${fmt(c.balance)} balance is kept but you won't see or use it until you turn ${c.currency} on again.`}
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => save(c.currency, false)}
                    className="h-10 rounded-lg bg-destructive px-4 font-semibold text-white hover:bg-destructive/90"
                  >
                    Turn off {c.currency}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirming(null)}
                    className="h-10 calm-btn-outline px-4 font-semibold"
                  >
                    Keep it on
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
