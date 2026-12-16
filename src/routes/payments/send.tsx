// src/routes/payments/send.tsx
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Info, Loader2, Send } from "lucide-react";
import { AppShell } from "@/components/wsa/AppShell";
import { PartnerPicker } from "@/components/payments/PartnerPicker";
import { PaymentDetailsFields } from "@/components/payments/PaymentDetailsFields";
import { PaymentReview } from "@/components/payments/PaymentReview";
import { StepIndicator } from "@/components/payments/StepIndicator";
import { useSendPayment } from "@/hooks/useSendPayment";

// ✅ بنعرّف شكل الـ query params اللي الصفحة ممكن تستقبلها (جاية من زرار Transfer
// في صفحة /payments — partnerId + partnerName) عشان نعبي الشريك تلقائي.
type SendPaymentSearch = {
  partnerId?: number;
  partnerName?: string;
};

export const Route = createFileRoute("/payments/send")({
  head: () => ({
    meta: [
      { title: "Send Payment — LNF Pay" },
      {
        name: "description",
        content: "Make a payment to one of your LNF Pay trading partners.",
      },
    ],
  }),
  // ✅ بنحول الـ query params الجاية من الرابط (partnerId/partnerName) لقيم من نوع
  // معروف بدل ما تفضل strings من غير تحقق. لو مش موجودة، بترجع undefined عادي.
  validateSearch: (search: Record<string, unknown>): SendPaymentSearch => ({
    partnerId:
      search["partnerId"] !== undefined &&
      search["partnerId"] !== null &&
      search["partnerId"] !== ""
        ? Number(search["partnerId"])
        : undefined,
    partnerName:
      typeof search["partnerName"] === "string"
        ? search["partnerName"]
        : undefined,
  }),
  beforeLoad: async () => {
    const { tokenService } = await import("@/services/token.service");
    const token = tokenService.getToken();
    // لو مفيش توكن، طير المستخدم للصفحة الرئيسية
    if (!token) {
      throw redirect({
        to: "/",
      });
    }
  },
  component: SendPayment,
});

const SIDEBAR = {
  title: "PAYMENTS",
  items: [
    { label: "Payment Processing", to: "/payments" },
    { label: "Send Payment", hint: "Pay a partner", to: "/payments/send" },
    {
      label: "Transfer to Partner",
      hint: "Partner-to-partner transfer",
      to: "/payments/send",
    },
    {
      label: "Withdraw Funds",
      hint: "Send to your bank account",
      to: "/payments/withdraw",
    },
    {
      label: "Deposit / Add Funds",
      hint: "Fund your LNF Pay account",
      to: "/payments/deposit",
    },
    {
      label: "Payment Approvals",
      hint: "Review and approve payments",
      to: "/transactions",
    },
    {
      label: "Scheduled Payments",
      hint: "Manage recurring payments",
      to: "/transactions",
    },
  ],
};

function SendPayment() {
  const { partnerId, partnerName } = Route.useSearch();
  const p = useSendPayment({ partnerId, partnerName });

  return (
    <AppShell sidebar={SIDEBAR}>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-full gradient-primary text-primary-foreground">
            <Send className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Send Payment</h1>
            <p className="text-sm text-muted-foreground">
              Make a payment to one of your LNF Pay trading partners.
            </p>
          </div>
        </div>

        <StepIndicator current={p.step} />

        {p.step === 1 && (
          <div className="surface-card p-6">
            <h2 className="font-semibold mb-6">Payment Details</h2>

            <div className="mb-6">
              <label className="text-sm font-medium block mb-2">
                Pay To (Partner) <span className="text-destructive">*</span>
              </label>
              <PartnerPicker
                selectedPartner={p.selectedPartner}
                isPrefilled={p.isPrefilled}
                searchTerm={p.searchTerm}
                onSearchChange={p.setSearchTerm}
                partners={p.partners}
                favorites={p.favorites}
                isFavorite={p.isFavorite}
                isSearching={p.isSearching}
                onSelect={p.selectPartner}
                onClear={p.clearPartner}
              />
            </div>

            <PaymentDetailsFields
              currency={p.currency}
              availableCurrencies={p.availableCurrencies}
              selectedBalance={p.selectedBalance}
              amount={p.amount}
              reference={p.reference}
              onCurrencyChange={p.setCurrency}
              onAmountChange={p.setAmount}
              onReferenceChange={p.setReference}
            />

            <button
              onClick={() => p.goToStep(2)}
              disabled={!p.draft.isValid}
              className="mt-6 w-full gradient-primary h-12 rounded-lg text-sm font-semibold text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue to Review
            </button>
          </div>
        )}

        {p.step === 2 && (
          <div className="surface-card p-6">
            <h2 className="font-semibold mb-6">Review & Confirm</h2>
            <PaymentReview partner={p.selectedPartner} draft={p.draft} />
            <div className="mt-6 flex gap-4">
              <button
                onClick={() => p.goToStep(1)}
                className="flex-1 h-12 rounded-lg bg-secondary text-sm font-semibold hover:bg-secondary/80"
              >
                Back
              </button>
              <button
                onClick={p.submit}
                disabled={p.isSubmitting}
                className="flex-1 gradient-primary h-12 rounded-lg text-sm font-semibold text-primary-foreground disabled:opacity-50"
              >
                {p.isSubmitting ? (
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Send className="inline h-4 w-4 mr-2" /> Confirm Payment
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 rounded-xl bg-secondary p-4 text-center">
          <p className="text-sm font-semibold">Need Help?</p>
          <p className="text-xs text-muted-foreground">
            Our support team is here to help you.
          </p>
          <button className="mt-2 rounded-lg bg-primary/10 px-4 py-2 text-xs font-semibold text-primary">
            Contact Support
          </button>
        </div>
      </div>
    </AppShell>
  );
}
