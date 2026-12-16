// src/models/transaction.model.ts
import type { Transaction } from "@/services/transaction.service";

export type TransactionDirection = "in" | "out" | null;

export interface FromToInfo {
  direction: TransactionDirection;
  text: string;
}

export interface TransactionExportRow {
  Date: string;
  User: string;
  Type: string;
  "From / To": string;
  Description: string;
  Currency: string;
  Amount: number;
  Status: string;
}

const TYPE_LABELS: Record<string, string> = {
  add: "Deposit",
  withdraw: "Withdrawal",
  transfer: "Transfer",
};

const TYPE_ICONS: Record<string, string> = {
  add: "💰",
  withdraw: "🏦",
  transfer: "🔄",
};

const TYPE_COLORS: Record<string, string> = {
  add: "text-success",
  withdraw: "text-destructive",
  transfer: "text-primary",
};

/**
 * 🧩 Transaction Model — كل منطق العرض بتاع المعاملة (النوع، الإشارة، من/إلى، التنسيق)
 * في مكان واحد بدل ما يتكرر في الجدول والتصدير.
 */
export class TransactionModel {
  private constructor(private readonly dto: Transaction) {}

  static from(dto: Transaction): TransactionModel {
    return new TransactionModel(dto);
  }

  static fromList(list: readonly Transaction[]): TransactionModel[] {
    return list.map((dto) => TransactionModel.from(dto));
  }

  get raw(): Transaction {
    return this.dto;
  }

  get id(): number {
    return this.dto.id;
  }

  get userName(): string {
    return this.dto.user_name || "";
  }

  get userInitial(): string {
    return this.dto.user_name?.[0] || "U";
  }

  get currency(): string {
    return this.dto.currency;
  }

  get status(): string {
    return this.dto.status;
  }

  get isDeposit(): boolean {
    return this.dto.type === "add";
  }

  get isWithdrawal(): boolean {
    return this.dto.type === "withdraw";
  }

  get isTransfer(): boolean {
    return this.dto.type === "transfer";
  }

  /** المستخدم الحالي هو اللي بعت التحويل؟ */
  get isSender(): boolean {
    return this.dto.from_user_id === this.dto.user_id;
  }

  get typeLabel(): string {
    return TYPE_LABELS[this.dto.type] ?? this.dto.type;
  }

  get typeIcon(): string {
    return TYPE_ICONS[this.dto.type] ?? "📄";
  }

  get colorClass(): string {
    return TYPE_COLORS[this.dto.type] ?? "text-foreground";
  }

  get description(): string {
    return this.dto.description || this.dto.type;
  }

  /** "+" للإيداع، "-" للسحب، فاضي للتحويل */
  get amountSign(): "+" | "-" | "" {
    if (this.isDeposit) return "+";
    if (this.isWithdrawal) return "-";
    return "";
  }

  /** المبلغ كرقم بإشارته (للتصدير) */
  get signedAmount(): number {
    const value = parseFloat(this.dto.amount);
    return this.isWithdrawal ? -value : value;
  }

  /** مثال: "USD 1,250.00" */
  get formattedAmount(): string {
    const value = parseFloat(this.dto.amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
    });
    return `${this.dto.currency} ${value}`;
  }

  get formattedDate(): string {
    return new Date(this.dto.created_at).toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  /** من/إلى — الاتجاه والنص (بنستخدمه في الجدول والتصدير) */
  get fromTo(): FromToInfo {
    const d = this.dto;
    if (this.isDeposit) {
      return { direction: "in", text: `From: ${d.from_user_name || "System"}` };
    }
    if (this.isWithdrawal) {
      return { direction: "out", text: `To: ${d.to_user_name || "Bank"}` };
    }
    if (this.isTransfer) {
      return this.isSender
        ? { direction: "out", text: `To: ${d.to_user_name || `User #${d.to_user_id}`}` }
        : { direction: "in", text: `From: ${d.from_user_name || `User #${d.from_user_id}`}` };
    }
    return { direction: null, text: "—" };
  }

  toExportRow(): TransactionExportRow {
    return {
      Date: this.formattedDate,
      User: this.userName,
      Type: this.typeLabel,
      "From / To": this.fromTo.text,
      Description: this.description,
      Currency: this.dto.currency,
      Amount: this.signedAmount,
      Status: this.dto.status,
    };
  }
}
