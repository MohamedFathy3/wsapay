// src/hooks/useSendPayment.ts
import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useApp } from "@/contexts/AppContext";
import { walletService } from "@/services/wallet.service";
import { extractApiError } from "@/lib/api-error";
import {
  InvoiceLine,
  PaymentBatch,
  type InvoiceInput,
} from "@/models/payment-batch.model";
import type { PayablePartner } from "@/models/payable-partner.model";
import { usePayablePartners } from "./usePayablePartners";

export type PaymentStep = "form" | "review" | "receipt";

export const emptyInvoice = (): InvoiceInput => ({
  number: "",
  paying: "",
  shipment: "",
  notes: "",
});

export interface Receipt {
  /** رقم العملية لو الـ API رجّعه */
  reference: string | null;
  paidAt: Date;
  partner: PayablePartner;
  currency: string;
  batch: PaymentBatch;
  balanceAfter: number;
}

interface Options {
  partnerId: number | undefined;
}

/** 🪝 صفحة Make a payment: الشريك، العملة، الفواتير، المراجعة، التأكيد والإيصال */
export function useSendPayment({ partnerId }: Options) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, refreshUser } = useApp();
  const { favorites } = usePayablePartners("");

  const [step, setStep] = useState<PaymentStep>("form");
  const [chosenId, setChosenId] = useState<number | null>(null);
  const [currencyChoice, setCurrencyChoice] = useState<string | null>(null);
  const [invoice, setInvoice] = useState<InvoiceInput>(emptyInvoice());
  const [batch, setBatch] = useState(new PaymentBatch());
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const partnerIdValue = chosenId ?? partnerId ?? null;
  const partner = favorites.find((p) => p.id === partnerIdValue) ?? null;

  const balances = useMemo(
    () => (user?.balances ?? []).filter((b) => parseFloat(b.balance) > 0),
    [user?.balances],
  );
  const currency =
    balances.find((b) => b.currency === currencyChoice)?.currency ??
    balances[0]?.currency ??
    "";
  const balance = parseFloat(
    balances.find((b) => b.currency === currency)?.balance ?? "0",
  );

  const setPartner = (id: number | null) => setChosenId(id);

  // تغيير العملة بيفضي قايمة الفواتير (الفواتير بعملة واحدة)
  const setCurrency = (value: string) => {
    if (value !== currency) setBatch(new PaymentBatch());
    setCurrencyChoice(value);
  };

  const updateInvoice = (patch: Partial<InvoiceInput>) => {
    setFormError(null);
    setInvoice((prev) => ({ ...prev, ...patch }));
  };

  const addInvoice = () => {
    const { batch: next, result } = batch.add(new InvoiceLine(invoice));
    if (!result.ok) {
      setFormError(result.error ?? "Check the invoice details.");
      return;
    }
    setBatch(next);
    setInvoice(emptyInvoice());
    setFormError(null);
  };

  const removeInvoice = (number: string) => setBatch((b) => b.remove(number));

  const balanceAfter = batch.balanceAfterCents(balance) / 100;
  const canReview = !!partner && !!currency && batch.hasEnoughBalance(balance);

  const goToReview = () => {
    if (canReview) setStep("review");
  };

  const reset = () => {
    setStep("form");
    setBatch(new PaymentBatch());
    setInvoice(emptyInvoice());
    setReceipt(null);
    setFormError(null);
  };

  const confirm = async () => {
    if (!canReview || !partner || isSubmitting) return; // منع الضغط المزدوج
    setIsSubmitting(true);
    try {
      const result = await walletService.transfer({
        to_user_id: partner.id,
        amount: batch.total,
        currency,
        description: batch.description,
      });

      if (result.status === "approved") {
        const data = (result.data ?? {}) as { id?: number };
        setReceipt({
          reference: data.id ? `PAY-${data.id}` : null,
          paidAt: new Date(),
          partner,
          currency,
          batch,
          balanceAfter,
        });
        setStep("receipt");
        toast.success("Payment sent");
        queryClient.invalidateQueries({ queryKey: ["ledger"] });
        queryClient.invalidateQueries({ queryKey: ["transactions"] });
        void refreshUser().catch(() => undefined);
      } else {
        toast.error(result.error || result.message || "Payment failed");
      }
    } catch (error) {
      toast.error(extractApiError(error, "Payment failed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const cancel = () => navigate({ to: "/dashboard" });

  return {
    step,
    setStep,
    favorites,
    partner,
    partnerId: partnerIdValue,
    setPartner,
    balances,
    currency,
    setCurrency,
    balance,
    invoice,
    updateInvoice,
    addInvoice,
    removeInvoice,
    formError,
    batch,
    balanceAfter,
    canReview,
    goToReview,
    confirm,
    isSubmitting,
    receipt,
    reset,
    cancel,
  };
}

export type UseSendPaymentResult = ReturnType<typeof useSendPayment>;
