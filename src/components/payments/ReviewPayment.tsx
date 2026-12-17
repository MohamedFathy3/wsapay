import { Info, Loader2 } from "lucide-react";
import { money } from "@/models/payment-batch.model";
import type { UseSendPaymentResult } from "@/hooks/useSendPayment";

export function ReviewPayment({ p }: { p: UseSendPaymentResult }) {
  return (
    <>
      <p className="mt-1 text-foreground/80">
        Check the details carefully before confirming.
      </p>

      <section className="mt-6 calm-card p-6">
        <dl className="grid gap-x-10 gap-y-3 text-[15px] sm:grid-cols-[180px_1fr]">
          <dt className="font-semibold text-foreground/80">Paying from</dt>
          <dd>
            Your {p.currency} balance ({p.currency}{" "}
            {money(Math.round(p.balance * 100))})
          </dd>
          <dt className="font-semibold text-foreground/80">Payee</dt>
          <dd>
            {p.partner?.label} / LNF-{p.partner?.id}
          </dd>
          <dt className="font-semibold text-foreground/80">Currency</dt>
          <dd>{p.currency}</dd>
        </dl>
      </section>

      <div className="mt-5 overflow-x-auto calm-card">
        <table className="w-full text-[15px]">
          <thead className="bg-secondary/70 text-left">
            <tr>
              <th className="px-4 py-3 font-semibold">Invoice number</th>
              <th className="px-4 py-3 text-right font-semibold">Amount</th>
              <th className="px-4 py-3 font-semibold">Shipment reference</th>
            </tr>
          </thead>
          <tbody>
            {p.batch.lines.map((l) => (
              <tr key={l.number} className="calm-row">
                <td className="px-4 py-3">{l.number}</td>
                <td className="px-4 py-3 text-right">{money(l.payingCents)}</td>
                <td className="px-4 py-3">{l.shipment || "–"}</td>
              </tr>
            ))}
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
          <span className="text-[28px] font-bold text-primary">
            {p.currency} {money(Math.round(p.balanceAfter * 100))}
          </span>
        </div>
      </div>

      <div className="mt-5 flex gap-3">
        <button
          onClick={p.confirm}
          disabled={p.isSubmitting}
          className="inline-flex h-12 min-w-[170px] items-center justify-center rounded-lg bg-primary px-7 text-[15px] font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {p.isSubmitting ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            "Confirm payment"
          )}
        </button>
        <button
          onClick={() => p.setStep("form")}
          disabled={p.isSubmitting}
          className="inline-flex h-12 items-center calm-btn-outline px-7 text-[15px] font-semibold "
        >
          Back
        </button>
      </div>

      <div className="mt-6 flex items-center gap-3 calm-note px-5 py-3.5 text-sm">
        <Info className="h-5 w-5 shrink-0 text-primary" />
        This payment moves balance from your account to the payee. No bank
        transfer takes place between members.
      </div>
    </>
  );
}
