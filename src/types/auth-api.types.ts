// src/types/auth-api.types.ts — شكل ردود /login/members و /check-auth/members
import type { User } from "@/types/auth.types";

export interface ApiCountry {
  id: number;
  name: string;
  key: string;
  code: string;
  active: boolean;
  flag: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  deleted: boolean;
}

/** بيانات العضو زي ما الـ API بيرجّعها (login و check-auth بنفس الشكل) */
export interface ApiMember {
  id: number;
  name: string;
  displayName: string;
  email: string;
  email_company: string;
  phone: string;
  fax: string;
  address_one: string;
  address_two: string;
  city: string;
  state: string;
  postalCode: string;
  first_name_administrator: string;
  middle_name_administrator: string;
  last_name_administrator: string;
  mobile_administrator: string;
  phone_administrator: string | null;
  status: string;
  network?: { id: number; name: string; logo?: string | null } | null;
  network_id?: number | null;
  country: ApiCountry;
  logo: string | null;
  balances: NonNullable<User["balances"]>;
  subAccounts: unknown[];
  lastTransactions: NonNullable<User["lastTransactions"]>;
  Partners?: NonNullable<User["Partners"]>;
  pendingTransfer?: User["pendingTransfer"];
  bankAccounts?: unknown[];
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  deleted: boolean;
}

export interface LoginResponse {
  result: string;
  data: null;
  message: { type: string; access_token: string; data: ApiMember };
  status: number;
}

export interface CheckAuthResponse {
  result: string;
  data: null;
  message: { data: ApiMember };
  status: number;
}
