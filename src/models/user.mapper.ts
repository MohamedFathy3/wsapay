// src/models/user.mapper.ts
import type { User } from "@/types/auth.types";
import type { ApiMember } from "@/types/auth-api.types";
import { isCurrencyActive } from "@/lib/currency-status";

/** 🗺️ UserMapper — بيحوّل عضو الـ API إلى كائن User اللي التطبيق بيستخدمه */
export class UserMapper {
  static fromApi(data: ApiMember): User {
    // العملة اللي العضو قفلها بتختفي من الموقع كله؛ الإعدادات بتشوف الكل
    const currencies = (data.balances || []).map((b) => ({
      currency: b.currency,
      balance: String(b.balance ?? "0"),
      active: isCurrencyActive(b),
    }));
    return {
      id: data.id,
      name: data.name || data.displayName || data.first_name_administrator,
      email: data.email,
      role: "member",
      displayName: data.displayName,
      email_company: data.email_company,
      phone: data.phone,
      status: data.status,
      country: data.country,
      network: data.network ?? null,
      network_id: data.network_id ?? data.network?.id ?? null,
      currencies,
      balances: currencies
        .filter((c) => c.active)
        .map(({ currency, balance }) => ({ currency, balance })),
      lastTransactions: data.lastTransactions || [],
      Partners: data.Partners || [],
      bankAccounts: data.bankAccounts || [],
      ...(data.pendingTransfer
        ? { pendingTransfer: data.pendingTransfer }
        : {}),
      subAccounts: data.subAccounts || [],
      address_one: data.address_one,
      address_two: data.address_two,
      city: data.city,
      state: data.state,
      postalCode: data.postalCode,
      first_name_administrator: data.first_name_administrator,
      middle_name_administrator: data.middle_name_administrator,
      last_name_administrator: data.last_name_administrator,
      mobile_administrator: data.mobile_administrator,
      created_at: data.createdAt,
      updated_at: data.updatedAt,
    };
  }
}
