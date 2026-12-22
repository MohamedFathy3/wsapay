// src/models/user.mapper.ts
import type { User } from "@/types/auth.types";
import type { ApiMember } from "@/types/auth-api.types";

/** 🗺️ UserMapper — بيحوّل عضو الـ API إلى كائن User اللي التطبيق بيستخدمه */
export class UserMapper {
  static fromApi(data: ApiMember): User {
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
      balances: data.balances || [],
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
