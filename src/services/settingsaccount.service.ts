// src/services/settingsaccount.service.ts
import { BaseAdminService } from "./base.admin.service";
import type { BankAccount } from "./setting.service";

// ✅ تعريف الـ Type الجديد (حساب واحد بدل 3)
export interface BankAccountPayload {
  account_name?: string;
  account_type?: string;
  account_number?: string;
  bank_name?: string;
  bank_country?: string;
  beneficiary_bank?: string;
  beneficiary_bank_address?: string;
  swift?: string;
  routing_number?: string;
  beneficiary_name?: string;
  beneficiary_address?: string;
  beneficiary_account_number?: string;
}

class BankAccountService extends BaseAdminService<BankAccount, BankAccountPayload, BankAccountPayload> {
  protected readonly endpoint = "bank-account";
  protected readonly resourceName = "Bank account";

  /** ✅ إنشاء حساب بنكي جديد — POST /api/bank-account */
  createBankAccount(data: BankAccountPayload) {
    return this.create(data);
  }

  /** ✅ تحديث حساب بنكي — PUT /api/bank-account/{id} */
  updateBankAccount(id: number, data: BankAccountPayload) {
    return this.update(id, data);
  }

  /** ✅ حذف حسابات بنكية — DELETE /api/bank-account/delete */
  deleteBankAccounts(ids: number[]) {
    return this.request("deleting bank accounts", (http) =>
      http.delete("/bank-account/delete", { data: { ids } }),
    );
  }
}

/** الاسم القديم محفوظ عشان الـ imports الحالية تفضل شغالة */
export const settingService = new BankAccountService();
export const bankAccountService = settingService;
