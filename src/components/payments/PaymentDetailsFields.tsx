import { DollarSign, Info } from "lucide-react";
import type { Balance } from "@/models/payment-draft.model";

interface Props {
  currency: string;
  availableCurrencies: readonly Balance[];
  selectedBalance: Balance | null;
  amount: string;
  reference: string;
  onCurrencyChange: (value: string) => void;
  onAmountChange: (value: string) => void;
  onReferenceChange: (value: string) => void;
}

/** العملة + المبلغ + المرجع + ملاحظة مهمة */
export function PaymentDetailsFields({
  currency,
  availableCurrencies,
  selectedBalance,
  amount,
  reference,
  onCurrencyChange,
  onAmountChange,
  onReferenceChange,
}: Props) {
  return (
    <>
      {/* ✅ Currency & Amount */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm font-medium block mb-2">
            Payment Currency <span className="text-destructive">*</span>
          </label>
          <select
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value)}
            className="h-11 w-full rounded-lg bg-secondary/70 px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
          >
            {availableCurrencies.length > 0 ? (
              availableCurrencies.map((b) => (
                <option key={b.currency} value={b.currency}>
                  {b.currency} (Available: {parseFloat(b.balance).toFixed(2)})
                </option>
              ))
            ) : (
              <option value="USD">USD</option>
            )}
          </select>
          {selectedBalance && (
            <p className="mt-1 text-xs text-muted-foreground">
              Available: {selectedBalance.currency}{" "}
              {parseFloat(selectedBalance.balance).toFixed(2)}
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium block mb-2">
            Payment Amount <span className="text-destructive">*</span>
          </label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="number"
              value={amount}
              onChange={(e) => onAmountChange(e.target.value)}
              placeholder="0.00"
              className="h-11 w-full rounded-lg bg-secondary/70 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              step="0.01"
              min="0.01"
            />
          </div>
        </div>
      </div>

      {/* ✅ Reference */}
      <div className="mt-4">
        <label className="text-sm font-medium block mb-2">
          Payment Reference <span className="text-destructive">*</span>
        </label>
        <input
          value={reference}
          onChange={(e) => onReferenceChange(e.target.value)}
          placeholder="e.g. Invoice No. INV-20391"
          className="h-11 w-full rounded-lg bg-secondary/70 px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {/* ✅ Important Note */}
      <div className="mt-6 rounded-xl bg-info-soft p-4">
        <div className="flex gap-3">
          <Info className="h-5 w-5 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-semibold">Important Note</p>
            <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
              <li>
                • Payments to partners within LNF Pay are processed immediately.
              </li>
              <li>
                • Ensure your payment reference is correct, it will be shown to
                your partner.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
