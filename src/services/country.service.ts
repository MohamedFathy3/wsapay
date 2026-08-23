// src/services/country.service.ts
import api from "@/lib/api";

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

class CountryService {
  private static instance: CountryService;
  private countriesCache: Country[] | null = null;

  static getInstance(): CountryService {
    if (!CountryService.instance) {
      CountryService.instance = new CountryService();
    }
    return CountryService.instance;
  }

  /**
   * 📥 جلب كل الدول
   */
  async getAllCountries(): Promise<Country[]> {
    // استخدام cache
    if (this.countriesCache) {
      return this.countriesCache;
    }

    try {
      console.log("📥 Fetching countries...");
      const response = await api.get<CountriesResponse>("/fetch-countries");
      console.log("✅ Countries loaded:", response.data.data.length);
      this.countriesCache = response.data.data || [];
      return this.countriesCache;
    } catch (error) {
      console.error("❌ Error fetching countries:", error);
      return [];
    }
  }

  /**
   * 🔍 البحث عن دولة بالاسم
   */
  async searchCountries(searchTerm: string): Promise<Country[]> {
    try {
      const allCountries = await this.getAllCountries();
      if (!searchTerm.trim()) return allCountries;
      
      const query = searchTerm.toLowerCase();
      return allCountries.filter(
        (country) =>
          country.name.toLowerCase().includes(query) ||
          country.code.toLowerCase().includes(query) ||
          country.key.includes(query)
      );
    } catch (error) {
      console.error("❌ Error searching countries:", error);
      return [];
    }
  }

  /**
   * 🇺🇳 جلب دولة بالـ Code
   */
  async getCountryByCode(code: string): Promise<Country | undefined> {
    const all = await this.getAllCountries();
    return all.find((c) => c.code === code || c.key === code);
  }

  /**
   * 🇺🇳 جلب دولة بالـ ID
   */
  async getCountryById(id: number): Promise<Country | null> {
    try {
      const countries = await this.getAllCountries();
      return countries.find((c) => c.id === id) || null;
    } catch (error) {
      console.error("❌ Error fetching country:", error);
      return null;
    }
  }

  /**
   * 🔄 مسح الـ Cache
   */
  clearCache(): void {
    this.countriesCache = null;
  }
}

export const countryService = CountryService.getInstance();