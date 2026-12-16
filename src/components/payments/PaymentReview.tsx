import type { PayablePartner } from "@/models/payable-partner.model";
import type { PaymentDraft } from "@/models/payment-draft.model";

/** ملخص الدفعة قبل التأكيد */
export function PaymentReview({
  partner,
  draft,
}: {
  partner: PayablePartner | null;
  draft: PaymentDraft;
}) {
  return (
    <>
      <div className="space-y-4">
        <div className="flex justify-between border-b border-border/40 pb-3">
          <span className="text-muted-foreground">Pay To</span>
          <span className="font-medium">{partner?.label}</span>
        </div>
        <div className="flex justify-between border-b border-border/40 pb-3">
          <span className="text-muted-foreground">Currency</span>
          <span className="font-medium">{draft.currency}</span>
        </div>
        <div className="flex justify-between border-b border-border/40 pb-3">
          <span className="text-muted-foreground">Amount</span>
          <span className="font-bold text-lg">{draft.formattedAmount}</span>
        </div>
        <div className="flex justify-between border-b border-border/40 pb-3">
          <span className="text-muted-foreground">Reference</span>
          <span className="font-medium">{draft.reference}</span>
        </div>
        <div className="flex justify-between border-b border-border/40 pb-3">
          <span className="text-muted-foreground">Fee</span>
          <span className="font-medium text-success">Free</span>
        </div>
      </div>

      {/* ✅ Summary */}
      <div className="mt-6 rounded-xl bg-secondary/50 p-4">
        <p className="font-semibold">Transfer Summary</p>
        <div className="mt-2 space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">You Pay</span>
            <span className="font-medium">{draft.formattedAmount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Recipient Gets</span>
            <span className="font-medium">{draft.formattedAmount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Transfer Fee</span>
            <span className="font-medium text-success">Free</span>
          </div>
          <div className="flex justify-between border-t border-border/40 pt-2 font-semibold">
            <span>Total Deducted</span>
            <span>{draft.formattedAmount}</span>
          </div>
        </div>
      </div>
    </>
  );
}
