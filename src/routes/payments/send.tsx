// src/routes/payments/send.tsx
import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/wsa/AppShell";
import { MakePaymentForm } from "@/components/payments/MakePaymentForm";
import { PaymentReceipt } from "@/components/payments/PaymentReceipt";
import { ReviewPayment } from "@/components/payments/ReviewPayment";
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
      { title: "Make a payment — LNF Pay" },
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

const TITLES = {
  form: "Make a payment",
  review: "Review payment",
  receipt: "",
} as const;

function SendPayment() {
  const { partnerId } = Route.useSearch();
  const p = useSendPayment({ partnerId });

  return (
    <AppShell>
      {p.step === "receipt" && p.receipt ? (
        <PaymentReceipt receipt={p.receipt} onNew={p.reset} />
      ) : (
        <>
          <h1 className="text-[34px] font-bold leading-tight tracking-tight text-brand-ink">
            {TITLES[p.step]}
          </h1>
          {p.step === "form" ? (
            <MakePaymentForm p={p} />
          ) : (
            <ReviewPayment p={p} />
          )}
        </>
      )}
    </AppShell>
  );
}
