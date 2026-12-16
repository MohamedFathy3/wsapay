// src/services/setting.service.ts
import { BaseService } from "./base.service";

export interface BankAccount {
  id: number;
  accountName: string;
  accountType: string;
  accountNumber: string | null;
  bankName: string | null;
  bankCountry: string;
  beneficiaryBank: string | null;
  beneficiaryBankAddress: string | null;
  swift: string | null;
  routingNumber: string | null;
  beneficiaryName: string | null;
  beneficiaryAddress: string | null;
  beneficiaryAccountNumber: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SettingsResponse {
  data: BankAccount[];
  result: string;
  message: string;
  status: number;
}

class SettingService extends BaseService {
  protected readonly serviceName = "SettingService";

  /** 📥 جلب الحسابات البنكية */
  async getBankAccounts(): Promise<BankAccount[]> {
    const response = await this.requestOr<SettingsResponse | null>(
      "fetching bank accounts",
      (http) => http.get<SettingsResponse>("/setting-public"),
      null,
    );
    return response?.data ?? [];
  }

  /** 🔍 جلب حساب بنكي بالـ ID */
  async getBankAccountById(id: number): Promise<BankAccount | null> {
    const accounts = await this.getBankAccounts();
    return accounts.find((a) => a.id === id) || null;
  }
}

export const settingService = new SettingService();
