import { Info, Plus, Trash2 } from "lucide-react";
import { money } from "@/models/payment-batch.model";
import type { UseSendPaymentResult } from "@/hooks/useSendPayment";

const FIELD = "h-12 w-full calm-input px-4 text-[15px]  ";
const LABEL = "mb-1.5 block text-sm font-semibold text-foreground/80";

export function MakePaymentForm({ p }: { p: UseSendPaymentResult }) {
  const { invoice, updateInvoice } = p;
  const noBalance = p.balances.length === 0;

  return (
    <>
      <p className="mt-1 text-foreground/80">
        Pay an active trading partner from your available balance.
      </p>

      <div className="mt-6 grid items-end gap-5 md:grid-cols-[1fr_260px_auto]">
        <div>
          <label className={LABEL} htmlFor="payee">
            Payee (trading partner)
          </label>
          <select
            id="payee"
            value={p.partnerId ?? ""}
            onChange={(e) =>
              p.setPartner(e.target.value ? Number(e.target.value) : null)
            }
            className={FIELD}
          >
            <option value="">Select a trading partner</option>
            {p.favorites.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label} / LNF-{f.id}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={LABEL} htmlFor="currency">
            Currency
          </label>
          <select
            id="currency"
            value={p.currency}
            onChange={(e) => p.setCurrency(e.target.value)}
            disabled={noBalance}
            className={FIELD}
          >
            {noBalance && <option value="">No balance</option>}
            {p.balances.map((b) => (
              <option key={b.currency} value={b.currency}>
                {b.currency}
              </option>
            ))}
          </select>
        </div>
        <div className="border-l border-border pl-5">
          <p className="text-sm text-foreground/80">Available balance</p>
          <p className="text-[28px] font-bold leading-tight text-primary">
            {p.currency || "—"} {money(Math.round(p.balance * 100))}
          </p>
        </div>
      </div>

      {p.favorites.length === 0 && (
        <p className="mt-3 text-sm text-muted-foreground">
          You have no trading partners yet. Add one from Partners first.
        </p>
      )}

      {/* ===== تفاصيل الفاتورة ===== */}
      <section className="mt-6 calm-card p-6">
        <h2 className="text-xl font-bold">Invoice details</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className={LABEL} htmlFor="inv-number">
              Invoice number
            </label>
            <input
              id="inv-number"
              value={invoice.number}
              onChange={(e) => updateInvoice({ number: e.target.value })}
              placeholder="e.g. INV-79001"
              className={FIELD}
            />
          </div>
          <div>
            <label className={LABEL} htmlFor="inv-pay">
              Amount to pay ({p.currency || "—"})
            </label>
            <input
              id="inv-pay"
              inputMode="decimal"
              value={invoice.paying}
              onChange={(e) => updateInvoice({ paying: e.target.value })}
              placeholder="0.00"
              className={FIELD}
            />
          </div>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-[1fr_2fr]">
          <div>
            <label className={LABEL} htmlFor="inv-ship">
              Shipment reference (optional)
            </label>
            <input
              id="inv-ship"
              value={invoice.shipment}
              onChange={(e) => updateInvoice({ shipment: e.target.value })}
              placeholder="e.g. SHP-10500"
              className={FIELD}
            />
          </div>
          <div>
            <label className={LABEL} htmlFor="inv-notes">
              Notes (optional)
            </label>
            <input
              id="inv-notes"
              value={invoice.notes}
              onChange={(e) => updateInvoice({ notes: e.target.value })}
              placeholder="Add a note (optional)"
              className={FIELD}
            />
          </div>
        </div>
        {p.formError && (
          <p role="alert" className="mt-3 text-sm font-medium text-destructive">
            {p.formError}
          </p>
        )}
        <div className="mt-4 flex justify-end">
          <button
            onClick={p.addInvoice}
            disabled={noBalance}
            className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-6 text-[15px] font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            <Plus className="h-5 w-5" /> Add invoice
          </button>
        </div>
      </section>

      {/* ===== الفواتير المضافة ===== */}
      <h2 className="mt-7 text-xl font-bold">
        Invoices to pay{" "}
        <span className="ml-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-sm text-primary">
          {p.batch.lines.length}
        </span>
      </h2>
      <div className="mt-3 overflow-x-auto calm-card">
        <table className="w-full text-[15px]">
          <thead className="bg-secondary/70 text-left">
            <tr>
              <th className="px-4 py-3 font-semibold">Invoice number</th>
              <th className="px-4 py-3 text-right font-semibold">
                Amount ({p.currency})
              </th>
              <th className="px-4 py-3 font-semibold">Shipment reference</th>
              <th className="px-4 py-3 font-semibold">Notes</th>
              <th className="px-2 py-3" />
            </tr>
          </thead>
          <tbody>
            {p.batch.lines.length > 0 ? (
              p.batch.lines.map((l) => (
                <tr key={l.number} className="calm-row">
                  <td className="px-4 py-3">{l.number}</td>
                  <td className="px-4 py-3 text-right">
                    {money(l.payingCents)}
                  </td>
                  <td className="px-4 py-3">{l.shipment || "–"}</td>
                  <td className="px-4 py-3">{l.notes || "–"}</td>
                  <td className="px-2 py-3">
                    <button
                      onClick={() => p.removeInvoice(l.number)}
                      aria-label={`Remove ${l.number}`}
                      className="rounded p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-muted-foreground"
                >
                  Add an invoice to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-10 gap-y-2 calm-note px-6 py-4">
        <div className="flex items-baseline gap-4">
          <span className="font-semibold">Total payment</span>
          <span className="text-[28px] font-bold text-primary">
            {p.currency} {money(p.batch.totalCents)}
          </span>
        </div>
        <span className="hidden h-8 w-px bg-border md:block" />
        <div className="flex items-baseline gap-4">
          <span className="font-semibold">Balance after payment</span>
          <span
            className={`text-[28px] font-bold ${p.balanceAfter < 0 ? "text-destructive" : "text-primary"}`}
          >
            {p.currency} {money(Math.round(p.balanceAfter * 100))}
          </span>
        </div>
      </div>
      {!p.batch.isEmpty && p.balanceAfter < 0 && (
        <p role="alert" className="mt-2 text-sm font-medium text-destructive">
          Your balance in {p.currency} is not enough for this payment.
        </p>
      )}

      <div className="mt-5 flex gap-3">
        <button
          onClick={p.goToReview}
          disabled={!p.canReview}
          className="inline-flex h-12 items-center rounded-lg bg-primary px-7 text-[15px] font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Review payment
        </button>
        <button
          onClick={p.cancel}
          className="inline-flex h-12 items-center calm-btn-outline px-7 text-[15px] font-semibold "
        >
          Cancel
        </button>
      </div>

      <div className="mt-6 flex items-center gap-3 calm-note px-5 py-3.5 text-sm">
        <Info className="h-5 w-5 shrink-0 text-primary" />
        Full or partial invoice payments are supported. You must have enough
        balance in the selected currency.
      </div>
    </>
  );
}
