// src/models/payment-draft.model.ts

export interface Balance {
  currency: string;
  balance: string;
}

/** 🧩 PaymentDraft — مسودة الدفعة وقواعد التحقق منها وتنسيق عرضها */
export class PaymentDraft {
  constructor(
    readonly partnerId: number | null,
    readonly currency: string,
    readonly amountInput: string,
    readonly reference: string,
  ) {}

  get amount(): number {
    return parseFloat(this.amountInput);
  }

  get isValid(): boolean {
    return (
      this.partnerId !== null &&
      this.amountInput !== "" &&
      this.amount > 0 &&
      !!this.reference
    );
  }

  get formattedAmount(): string {
    return `${this.currency} ${this.amount.toFixed(2)}`;
  }

  /** العملات اللي رصيدها أكبر من صفر */
  static availableCurrencies(
    balances: readonly Balance[] | undefined,
  ): Balance[] {
    return (balances ?? []).filter((b) => parseFloat(b.balance) > 0);
  }
}
