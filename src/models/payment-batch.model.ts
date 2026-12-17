// src/models/payment-batch.model.ts

const toCents = (v: string): number => Math.round(parseFloat(v || "0") * 100);
export const money = (cents: number): string =>
  (cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export interface InvoiceInput {
  number: string;
  paying: string;
  shipment: string;
  notes: string;
}

export interface Validation {
  ok: boolean;
  error?: string;
}

/**
 * 🧩 InvoiceLine — فاتورة واحدة في الدفعة. كل الحسابات بالـ cents (أعداد صحيحة)
 * عشان نتجنب أخطاء الكسور العشرية في الأموال.
 */
export class InvoiceLine {
  readonly payingCents: number;

  constructor(readonly input: InvoiceInput) {
    this.payingCents = toCents(input.paying);
  }

  get number(): string {
    return this.input.number.trim();
  }
  get shipment(): string {
    return this.input.shipment.trim();
  }
  get notes(): string {
    return this.input.notes.trim();
  }

  validate(): Validation {
    if (!this.number) return { ok: false, error: "Enter the invoice number." };
    if (!(this.payingCents > 0))
      return { ok: false, error: "Enter an amount to pay." };
    return { ok: true };
  }
}

/** 🧩 PaymentBatch — مجموعة فواتير بتتدفع لشريك واحد بعملة واحدة (تحويل واحد) */
export class PaymentBatch {
  private static readonly MAX_DESCRIPTION = 250;

  constructor(readonly lines: readonly InvoiceLine[] = []) {}

  add(line: InvoiceLine): { batch: PaymentBatch; result: Validation } {
    const result = line.validate();
    if (!result.ok) return { batch: this, result };
    if (
      this.lines.some(
        (l) => l.number.toLowerCase() === line.number.toLowerCase(),
      )
    )
      return {
        batch: this,
        result: { ok: false, error: "This invoice is already in the list." },
      };
    return {
      batch: new PaymentBatch([...this.lines, line]),
      result: { ok: true },
    };
  }

  remove(number: string): PaymentBatch {
    return new PaymentBatch(this.lines.filter((l) => l.number !== number));
  }

  get isEmpty(): boolean {
    return this.lines.length === 0;
  }
  get totalCents(): number {
    return this.lines.reduce((sum, l) => sum + l.payingCents, 0);
  }
  get total(): number {
    return this.totalCents / 100;
  }

  balanceAfterCents(balance: number): number {
    return Math.round(balance * 100) - this.totalCents;
  }

  hasEnoughBalance(balance: number): boolean {
    return !this.isEmpty && this.balanceAfterCents(balance) >= 0;
  }

  /**
   * الوصف اللي بيتبعت للـ API: "INV-1, INV-2 · SHP-1 · notes"
   * أول جزء قبل "·" هو رقم الفاتورة (بيستخدمه كشف الحساب في البحث بالفاتورة).
   */
  get description(): string {
    const invoices = this.lines.map((l) => l.number).join(", ");
    const shipments = [
      ...new Set(this.lines.map((l) => l.shipment).filter(Boolean)),
    ].join(", ");
    const notes = this.lines
      .map((l) => l.notes)
      .filter(Boolean)
      .join("; ");
    return [invoices, shipments, notes]
      .filter(Boolean)
      .join(" · ")
      .slice(0, PaymentBatch.MAX_DESCRIPTION);
  }
}
