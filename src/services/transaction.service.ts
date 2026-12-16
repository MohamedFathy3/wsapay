// src/services/transaction.service.ts
import { BaseService, type ListQuery } from "./base.service";

export interface Transaction {
  id: number;
  user_id: number;
  user_name: string;
  from_user_id: number | null;
  from_user_name: string | null;
  to_user_id: number | null;
  to_user_name: string | null;
  amount: string;
  currency: string;
  type: "add" | "withdraw" | "transfer";
  description: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  updated_at: string;
}

export interface TransactionsResponse {
  data: Transaction[];
  links: {
    first: string;
    last: string;
    prev: string | null;
    next: string | null;
  };
  meta: {
    current_page: number;
    from: number;
    last_page: number;
    links: Array<{
      url: string | null;
      label: string;
      active: boolean;
    }>;
    path: string;
    per_page: number;
    to: number;
    total: number;
  };
  result: string;
  message: string;
  status: number;
}

export interface TransactionFilterParams {
  search?: string;
  type?: string;
  currency?: string;
  status?: string;
  user_name?: string;
  from_user_name?: string;
  to_user_name?: string;
  date_from?: string;
  date_to?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

export interface TransactionFilters extends ListQuery<TransactionFilterParams> {}

export interface TransactionStats {
  total: number;
  pending: number;
  approved: number;
  totalAmount: number;
}

class TransactionService extends BaseService {
  protected readonly serviceName = "TransactionService";

  /** 📥 جلب المعاملات مع filters */
  getTransactions(query: TransactionFilters = {}): Promise<TransactionsResponse> {
    return this.postList<TransactionsResponse, TransactionFilterParams>(
      "fetching transactions",
      "/transactions-member/index",
      query,
    );
  }

  /** 📥 جلب معاملة بالـ ID */
  async getTransactionById(id: number): Promise<Transaction | null> {
    const response = await this.requestOr<{ data?: Transaction } | null>(
      "fetching transaction",
      (http) => http.get<{ data?: Transaction }>(`/transactions-member/${id}`),
      null,
    );
    return response?.data ?? null;
  }

  /** 📊 إحصائيات المعاملات */
  async getTransactionStats(): Promise<TransactionStats> {
    const empty: TransactionStats = { total: 0, pending: 0, approved: 0, totalAmount: 0 };
    try {
      const { data: transactions } = await this.getTransactions({ perPage: 100, paginate: 0 });
      return {
        total: transactions.length,
        pending: transactions.filter((t) => t.status === "pending").length,
        approved: transactions.filter((t) => t.status === "approved").length,
        totalAmount: transactions.reduce((sum, t) => sum + parseFloat(t.amount || "0"), 0),
      };
    } catch {
      return empty;
    }
  }
}

export const transactionService = new TransactionService();
