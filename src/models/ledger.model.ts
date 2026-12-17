// src/models/ledger.model.ts
import type { Transaction } from "@/services/transaction.service";

export type LedgerKind = "sent" | "received" | "bank_credit" | "return";

export const LEDGER_KIND_LABEL: Record<LedgerKind, string> = {
  sent: "Payment sent",
  received: "Payment received",
  bank_credit: "Bank credit confirmed by LNF",
  return: "Return settled by LNF",
};

const fmt = (n: number) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/** مبلغ بالـ cents عشان نتجنب أخطاء الكسور العشرية */
const toCents = (value: string | number) =>
  Math.round(parseFloat(String(value || "0")) * 100);

/**
 * 🧩 LedgerEntry — سطر واحد في كشف الحساب (مدين / دائن) بتاع عضو.
 * تحويلات الأعضاء (sent / received) مفصولة عن إيداعات البنك (bank_credit) ومرتجعات LNF (return).
 */
export class LedgerEntry {
  /** الرصيد بعد السطر ده (بيتحسب في Ledger) */
  balanceCents = 0;

  private constructor(
    readonly dto: Transaction,
    readonly kind: LedgerKind,
    readonly cents: number,
  ) {}

  static from(dto: Transaction): LedgerEntry {
    const cents = toCents(dto.amount);
    let kind: LedgerKind;
    if (dto.type === "add") kind = "bank_credit";
    else if (dto.type === "withdraw") kind = "return";
    else kind = dto.from_user_id === dto.user_id ? "sent" : "received";
    return new LedgerEntry(dto, kind, cents);
  }

  get id(): number {
    return this.dto.id;
  }
  get currency(): string {
    return this.dto.currency;
  }
  get date(): Date {
    return new Date(this.dto.created_at);
  }
  get isApproved(): boolean {
    return this.dto.status === "approved";
  }
  get status(): string {
    return this.dto.status;
  }
  get isDebit(): boolean {
    return this.kind === "sent" || this.kind === "return";
  }
  get label(): string {
    return LEDGER_KIND_LABEL[this.kind];
  }
  /** مبلغ بإشارته (سالب للمدين) — بيأثر على الرصيد بس لو العملية approved */
  get signedCents(): number {
    return this.isApproved ? (this.isDebit ? -this.cents : this.cents) : 0;
  }
  get debit(): number {
    return this.isDebit ? this.cents / 100 : 0;
  }
  get credit(): number {
    return this.isDebit ? 0 : this.cents / 100;
  }
  get balance(): number {
    return this.balanceCents / 100;
  }

  /** الطرف التاني في العملية */
  get counterparty(): string {
    const d = this.dto;
    if (this.kind === "sent")
      return d.to_user_name || `Member #${d.to_user_id ?? ""}`;
    if (this.kind === "received")
      return d.from_user_name || `Member #${d.from_user_id ?? ""}`;
    return "LNF";
  }

  /** المرجع (رقم الفاتورة / مرجع البنك...) */
  get reference(): string {
    return this.dto.description || `#${this.dto.id}`;
  }

  /** "Company / Reference" زي كشف الحساب */
  get companyReference(): string {
    return this.kind === "bank_credit" || this.kind === "return"
      ? this.reference
      : `${this.counterparty} / ${this.reference}`;
  }

  get formattedDate(): string {
    return this.date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  /** رقم الفاتورة لو الوصف بصيغة "INV-123 · SHP-1 · note" */
  get invoiceNumber(): string | null {
    const first = (this.dto.description || "").split("·")[0]?.trim();
    return first || null;
  }

  matches(term: string): boolean {
    const q = term.trim().toLowerCase();
    if (!q) return true;
    return [
      this.dto.description,
      this.counterparty,
      String(this.dto.id),
      this.label,
    ].some((v) => v?.toLowerCase().includes(q));
  }
}

export interface LedgerSummary {
  sent: number;
  received: number;
  bankCredits: number;
  returns: number;
  completedPayments: number;
  partners: number;
}

/**
 * 🧩 Ledger — كشف حساب عضو بعملة واحدة.
 * الرصيد بيتحسب بالرجوع من الرصيد الحالي اللي جاي من الـ API، فمش بنفترض رصيد افتتاحي.
 */
export class Ledger {
  readonly entries: LedgerEntry[];

  /** @param currentBalance الرصيد الحالي للعملة (من الـ API) */
  constructor(
    transactions: readonly Transaction[],
    currency: string,
    currentBalance: number,
  ) {
    const all = transactions
      .filter((t) => t.currency === currency)
      .map((t) => LedgerEntry.from(t))
      .sort((a, b) => a.date.getTime() - b.date.getTime() || a.id - b.id);

    let running = toCents(currentBalance);
    for (let i = all.length - 1; i >= 0; i--) {
      const entry = all[i]!;
      entry.balanceCents = running;
      running -= entry.signedCents;
    }
    this.entries = all;
    this.openingCents = running;
  }

  private readonly openingCents: number;

  /** الرصيد قبل أول عملية في التاريخ المتاح */
  get openingBalance(): number {
    return this.openingCents / 100;
  }

  between(from: Date | null, to: Date | null): LedgerEntry[] {
    const start = from ? startOfDay(from).getTime() : -Infinity;
    const end = to ? endOfDay(to).getTime() : Infinity;
    return this.entries.filter(
      (e) => e.date.getTime() >= start && e.date.getTime() <= end,
    );
  }

  /** الرصيد في أول الفترة (آخر رصيد قبل أول تاريخ) */
  openingFor(from: Date | null): number {
    if (!from) return this.openingBalance;
    const before = this.entries.filter(
      (e) => e.date.getTime() < startOfDay(from).getTime(),
    );
    return before.length > 0
      ? before[before.length - 1]!.balance
      : this.openingBalance;
  }

  closingFor(to: Date | null, currentBalance: number): number {
    if (!to) return currentBalance;
    const upTo = this.entries.filter(
      (e) => e.date.getTime() <= endOfDay(to).getTime(),
    );
    return upTo.length > 0
      ? upTo[upTo.length - 1]!.balance
      : this.openingBalance;
  }

  static summarize(entries: readonly LedgerEntry[]): LedgerSummary {
    const sum = (kind: LedgerKind) =>
      entries
        .filter((e) => e.kind === kind && e.isApproved)
        .reduce((total, e) => total + e.cents, 0) / 100;
    const approvedPayments = entries.filter(
      (e) => (e.kind === "sent" || e.kind === "received") && e.isApproved,
    );
    return {
      sent: sum("sent"),
      received: sum("received"),
      bankCredits: sum("bank_credit"),
      returns: sum("return"),
      completedPayments: approvedPayments.length,
      partners: new Set(
        approvedPayments.map((e) =>
          e.kind === "sent" ? e.dto.to_user_id : e.dto.from_user_id,
        ),
      ).size,
    };
  }

  static format = fmt;
}

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function endOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}
