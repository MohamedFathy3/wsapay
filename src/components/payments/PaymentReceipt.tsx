import { Link } from "@tanstack/react-router";
import { CheckCircle2, Printer } from "lucide-react";
import { money } from "@/models/payment-batch.model";
import type { Receipt } from "@/hooks/useSendPayment";

export function PaymentReceipt({
  receipt,
  onNew,
}: {
  receipt: Receipt;
  onNew: () => void;
}) {
  const { partner, currency, batch } = receipt;
  return (
    <>
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-9 w-9 text-success" />
        <h1 className="text-[34px] font-bold leading-tight tracking-tight text-brand-ink">
          Payment receipt
        </h1>
      </div>
      <p className="mt-1 text-foreground/80">
        Your payment was sent successfully.
      </p>

      <section className="mt-6 calm-card p-6">
        <dl className="grid gap-x-10 gap-y-3 text-[15px] sm:grid-cols-[180px_1fr]">
          {receipt.reference && (
            <>
              <dt className="font-semibold text-foreground/80">Reference</dt>
              <dd className="font-bold">{receipt.reference}</dd>
            </>
          )}
          <dt className="font-semibold text-foreground/80">Date</dt>
          <dd>
            {receipt.paidAt.toLocaleString("en-GB", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </dd>
          <dt className="font-semibold text-foreground/80">Paid to</dt>
          <dd>
            {partner.label} / LNF-{partner.id}
          </dd>
          <dt className="font-semibold text-foreground/80">Total paid</dt>
          <dd className="text-lg font-bold text-primary">
            {currency} {money(batch.totalCents)}
          </dd>
          <dt className="font-semibold text-foreground/80">
            Balance after payment
          </dt>
          <dd className="font-semibold">
            {currency} {money(Math.round(receipt.balanceAfter * 100))}
          </dd>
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
            {batch.lines.map((l) => (
              <tr key={l.number} className="calm-row">
                <td className="px-4 py-3">{l.number}</td>
                <td className="px-4 py-3 text-right">{money(l.payingCents)}</td>
                <td className="px-4 py-3">{l.shipment || "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 print:hidden">
        <button
          onClick={() => window.print()}
          className="inline-flex h-12 items-center gap-2 calm-btn-soft px-5 text-[15px] font-semibold "
        >
          <Printer className="h-4 w-4" /> Print / Save PDF
        </button>
        <Link
          to="/transactions"
          className="inline-flex h-12 items-center rounded-lg bg-primary px-6 text-[15px] font-semibold text-primary-foreground hover:bg-primary/90"
        >
          View statement
        </Link>
        <button
          onClick={onNew}
          className="inline-flex h-12 items-center calm-btn-outline px-6 text-[15px] font-semibold "
        >
          Make another payment
        </button>
      </div>
    </>
  );
}
