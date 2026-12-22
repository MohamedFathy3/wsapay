// src/services/index.ts — نقطة دخول واحدة لكل الـ services
export { BaseService } from "./base.service";
export type { ListQuery, ListPayload, ServiceResult } from "./base.service";
export { BaseAdminService } from "./base.admin.service";

export { authService } from "./auth.service";
export { contactService } from "./contact.service";
export { countryService } from "./country.service";
export { networkService } from "./network.service";
export { dashboardService } from "./dashboard.service";
export { notificationService } from "./notification.service";
export { partnerService } from "./partner.service";
export { profileService } from "./profile.service";
export { reportsService } from "./reports.service";
export { settingService } from "./setting.service";
export { bankAccountService } from "./settingsaccount.service";
export { tokenService } from "./token.service";
export { transactionService } from "./transaction.service";
export { walletService } from "./wallet.service";
