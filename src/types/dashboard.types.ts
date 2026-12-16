// src/types/dashboard.types.ts — شكل response بتاع /user/transfer-report
export interface ReportTransactionType {
  amount: number;
  transactions: number;
}

export interface ReportTransaction {
  id: number;
  user_id: number;
  user_name: string | null;
  from_user_id: number | null;
  from_user_name: string | null;
  to_user_id: number | null;
  to_user_name: string | null;
  amount: string;
  currency: "USD" | "EUR" | "GBP" | string;
  type: "add" | "withdraw" | "transfer" | "deposit" | string;
  description: string | null;
  status: "approved" | "pending" | "rejected" | string;
  read: number;
  created_at: string;
  updated_at: string;
}

export interface ReportDailyEntry {
  date: string;
  day: string;
  day_name: string;
  total_amount: number;
  transactions: number;
  types: {
    add: ReportTransactionType;
    withdraw: ReportTransactionType;
    transfer: ReportTransactionType;
    deposit: ReportTransactionType;
  };
}

export interface TransferReportResponse {
  data: ReportTransaction[];
  summary: {
    month: string;
    from: string;
    to: string;
    total_amount: number;
    transactions: number;
    types: {
      add: ReportTransactionType;
      withdraw: ReportTransactionType;
      transfer: ReportTransactionType;
      deposit: ReportTransactionType;
    };
    daily: ReportDailyEntry[];
  };
  meta?: {
    current_page: number;
    from: number;
    last_page: number;
    per_page: number;
    to: number;
    total: number;
  };
  result: string;
  message: string;
  status: number;
}
