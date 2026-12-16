// src/services/country.service.ts
import { BaseService } from "./base.service";

export interface Country {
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

export interface CountriesResponse {
  data: Country[];
  result: string;
  message: string;
  status: number;
}

class CountryService extends BaseService {
  private static instance: CountryService;
  protected readonly serviceName = "CountryService";
  private countriesCache: Country[] | null = null;

  static getInstance(): CountryService {
    if (!CountryService.instance) {
      CountryService.instance = new CountryService();
    }
    return CountryService.instance;
  }

  /** 📥 جلب كل الدول (بتتخزن في الـ cache بعد أول مرة) */
  async getAllCountries(): Promise<Country[]> {
    if (this.countriesCache) return this.countriesCache;

    const response = await this.requestOr<CountriesResponse | null>(
      "fetching countries",
      (http) => http.get<CountriesResponse>("/fetch-countries"),
      null,
    );
    // لو الطلب فشل ما نخزّنش [] في الـ cache عشان المحاولة الجاية تجرّب تاني
    if (!response) return [];
    this.countriesCache = response.data || [];
    return this.countriesCache;
  }

  /** 🔍 البحث عن دولة بالاسم أو الكود */
  async searchCountries(searchTerm: string): Promise<Country[]> {
    const all = await this.getAllCountries();
    if (!searchTerm.trim()) return all;

    const query = searchTerm.toLowerCase();
    return all.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.code.toLowerCase().includes(query) ||
        c.key.includes(query),
    );
  }

  /** 🇺🇳 جلب دولة بالـ Code */
  async getCountryByCode(code: string): Promise<Country | undefined> {
    const all = await this.getAllCountries();
    return all.find((c) => c.code === code || c.key === code);
  }

  /** 🇺🇳 جلب دولة بالـ ID */
  async getCountryById(id: number): Promise<Country | null> {
    const all = await this.getAllCountries();
    return all.find((c) => c.id === id) || null;
  }

  /** 🔄 مسح الـ Cache */
  clearCache(): void {
    this.countriesCache = null;
  }
}

export const countryService = CountryService.getInstance();
