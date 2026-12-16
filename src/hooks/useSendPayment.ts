// src/hooks/useSendPayment.ts
import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useApp } from "@/contexts/AppContext";
import { walletService } from "@/services/wallet.service";
import { extractApiError } from "@/lib/api-error";
import { PayablePartner } from "@/models/payable-partner.model";
import { PaymentDraft } from "@/models/payment-draft.model";
import { usePayablePartners } from "./usePayablePartners";

interface Options {
  partnerId: number | undefined;
  partnerName: string | undefined;
}

/**
 * 🪝 منطق صفحة Send Payment: اختيار الشريك (يدوي أو من الرابط)، مسودة الدفعة،
 * الخطوات، والإرسال.
 */
export function useSendPayment({ partnerId, partnerName }: Options) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useApp();

  const [step, setStep] = useState<1 | 2>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [manualPartner, setManualPartner] = useState<PayablePartner | null>(
    null,
  );
  const [linkDismissed, setLinkDismissed] = useState(false);
  const [currencyChoice, setCurrencyChoice] = useState("USD");
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");

  const { partners, favorites, isSearching, isFavorite } =
    usePayablePartners(searchTerm);

  // ✅ الشريك القادم من رابط "Transfer": نعرض اسمه فورًا، وأول ما نلاقيه في القوائم نستبدله ببياناته الكاملة
  const linkedPartner = useMemo(() => {
    if (!partnerId || linkDismissed) return null;
    return (
      [...partners, ...favorites].find((p) => p.id === partnerId) ??
      PayablePartner.stub(partnerId, partnerName)
    );
  }, [partnerId, partnerName, linkDismissed, partners, favorites]);

  const selectedPartner = manualPartner ?? linkedPartner;
  const isPrefilled = !manualPartner && !!linkedPartner;

  // ✅ العملات المتاحة من رصيد المستخدم، ولو العملة المختارة مش متاحة نختار أول متاحة
  const availableCurrencies = PaymentDraft.availableCurrencies(user?.balances);
  const currency = availableCurrencies.some(
    (b) => b.currency === currencyChoice,
  )
    ? currencyChoice
    : (availableCurrencies[0]?.currency ?? currencyChoice);
  const selectedBalance =
    availableCurrencies.find((b) => b.currency === currency) ?? null;

  const draft = new PaymentDraft(
    selectedPartner?.id ?? null,
    currency,
    amount,
    reference,
  );

  const selectPartner = (partner: PayablePartner) => {
    setManualPartner(partner);
    setSearchTerm("");
  };

  const clearPartner = () => {
    setManualPartner(null);
    setLinkDismissed(true);
    // بنمسح الـ partnerId من الرابط عشان الرفريش ما يعبيهوش تاني
    navigate({ to: "/payments/send", search: {}, replace: true });
  };

  const submit = async () => {
    if (!draft.isValid || draft.partnerId === null) return;
    setIsSubmitting(true);
    try {
      const result = await walletService.transfer({
        to_user_id: draft.partnerId,
        amount: draft.amount,
        currency: draft.currency,
        description: draft.reference,
      });

      if (result.status === "approved") {
        toast.success("Payment sent successfully! 🎉");
        // الأرصدة والمعاملات اتغيرت
        queryClient.invalidateQueries({ queryKey: ["transactions"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard"] });
        navigate({ to: "/payments" });
      } else {
        toast.error(result.error || result.message || "Payment failed");
      }
    } catch (error) {
      toast.error(extractApiError(error, "Payment failed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    step,
    goToStep: setStep,
    // partner
    searchTerm,
    setSearchTerm,
    partners,
    favorites,
    isFavorite,
    isSearching,
    selectedPartner,
    isPrefilled,
    selectPartner,
    clearPartner,
    // form
    currency,
    setCurrency: setCurrencyChoice,
    availableCurrencies,
    selectedBalance,
    amount,
    setAmount,
    reference,
    setReference,
    draft,
    // submit
    isSubmitting,
    submit,
  };
}

export type UseSendPaymentResult = ReturnType<typeof useSendPayment>;
