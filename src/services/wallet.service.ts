// src/services/wallet.service.ts
import { BaseService } from "./base.service";
import { partnerService, type Partner } from "./partner.service";

export interface WithdrawRequest {
  amount: number;
  currency: string;
  description: string;
}

export interface TransferRequest {
  to_user_id: number;
  amount: number;
  currency: string;
  description: string;
}

export interface WalletResponse {
  result: string;
  message: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
  status: number;
}

/** رد التحويل: الـ API بيرجّع status نصي ("approved") أو error لما التحويل يفشل */
export interface TransferResponse {
  status?: string | number;
  result?: string;
  message?: string;
  error?: string;
  data?: unknown;
}

class WalletService extends BaseService {
  protected readonly serviceName = "WalletService";

  /** 💰 سحب أموال */
  withdraw(data: WithdrawRequest): Promise<WalletResponse> {
    return this.request("withdraw", (http) => http.post<WalletResponse>("/wallet/withdraw", data));
  }

  /** 🔄 تحويل أموال لشريك */
  transfer(data: TransferRequest): Promise<TransferResponse> {
    return this.request("transfer", (http) => http.post<TransferResponse>("/wallet/transfer", data));
  }

  /** 📥 المفضلة — بتتجاب من partnerService (مصدر واحد للـ endpoint ده) */
  getFavorites(): Promise<Partner[]> {
    return partnerService.getFavorites();
  }

  /** 📥 كل الشركاء (بحث بالاسم أو رقم العضو أو الإيميل في صفحة الإرسال) */
  getAllMembers(page: number = 1, search: string = "") {
    return partnerService.getAllMembers({
      filters: search ? { search } : {},
      perPage: 20,
      page,
    });
  }
}

export const walletService = new WalletService();
