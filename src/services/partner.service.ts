// src/services/partner.service.ts
import { BaseService, type ServiceResult } from "./base.service";
import type { Network } from "./network.service";

export interface Partner {
  id: number;
  name: string;
  displayName: string;
  email_company?: string;
  phone: string;
  email: string;
  status?: string;
  city?: string;
  state?: string;
  country?: {
    id: number;
    name: string;
    key: string;
    code: string;
    flag: string;
  };
  /** الشبكة اللي العضو تابع لها (الاسم واللوجو) */
  network?: Network | null;
  network_id?: number | null;
  balances?: Array<{
    currency: string;
    balance: string;
  }>;
  logo?: string | null;
  favorite?: boolean;
  favoriteId?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PartnersResponse {
  result: string;
  message: string;
  data: Partner[];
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
    per_page: number;
    to: number;
    total: number;
  };
  status: number;
}

// ✅ الـ Response الجديد للمفضلة
export interface FavoritesResponse {
  data: Partner[]; // 👈 مباشرة array من الشركاء مع favorite: true
  result: string;
  message: string;
  status: number;
}

export interface MemberFilters {
  filters?: {
    search?: string;
    name?: string;
    email?: string;
    displayName?: string;
    email_company?: string;
    phone?: string;
    status?: string;
    country_id?: number;
    network_id?: number;
    city?: string;
    state?: string;
    [key: string]: any;
  };
  orderBy?: string;
  orderByDirection?: "asc" | "desc";
  perPage?: number;
  paginate?: boolean | number;
  page?: number;
}

class PartnerService extends BaseService {
  protected readonly serviceName = "PartnerService";

  /** 📥 جلب كل الشركاء (Members) — POST مع filters */
  getAllMembers(filters: MemberFilters = {}): Promise<PartnersResponse> {
    return this.postList<PartnersResponse>("fetching members", "/user/members", filters);
  }

  /** 📥 جلب شركاء المفضلة */
  async getFavorites(): Promise<Partner[]> {
    const response = await this.requestOr<FavoritesResponse | null>(
      "fetching favorites",
      (http) => http.get<FavoritesResponse>("/user/members/favorites"),
      null,
    );
    return response?.data ?? [];
  }

  /** ➕ إضافة شريك للمفضلة */
  addFavorite(userId: number): Promise<ServiceResult> {
    return this.toResult(
      "adding favorite",
      (http) => http.post("/user/members/favorite", { user_id: userId }),
      { success: "Partner added to favorites", failure: "Failed to add favorite" },
    );
  }

  /** ❌ إزالة شريك من المفضلة */
  removeFavorite(userId: number): Promise<ServiceResult> {
    return this.toResult(
      "removing favorite",
      (http) => http.delete("/user/members/favorite", { data: { user_id: userId } }),
      { success: "Partner removed from favorites", failure: "Failed to remove favorite" },
    );
  }

  /** 🔍 هل الشريك في المفضلة؟ */
  async isFavorite(userId: number): Promise<boolean> {
    const favorites = await this.getFavorites();
    return favorites.some((fav) => fav.id === userId);
  }
}

export const partnerService = new PartnerService();
