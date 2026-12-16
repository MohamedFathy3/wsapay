// src/services/ip.service.ts
import { getGeoIP } from "@/lib/geoip.server";
import {
  currencyForCountry,
  currencySymbolForCountry,
} from "@/lib/country-currency";
export interface IpInfo {
  ip: string;
  country: string;
  countryCode: string;
  currency: string;
  currencySymbol: string;
  timezone: string;
}

class IpService {
  private static instance: IpService;
  private cachedData: IpInfo | null = null;

  static getInstance(): IpService {
    if (!IpService.instance) {
      IpService.instance = new IpService();
    }
    return IpService.instance;
  }

  /**
   * 🌍 جلب معلومات المستخدم عن طريق Server Function
   */
  async getLocation(): Promise<IpInfo> {
    if (this.cachedData) {
      return this.cachedData;
    }

    try {
      const data = await getGeoIP();

      this.cachedData = {
        ip: data.ip,
        country: data.country,
        countryCode: data.countryCode,
        currency: currencyForCountry(data.countryCode),
        currencySymbol: currencySymbolForCountry(data.countryCode),
        timezone: data.timezone,
      };

      return this.cachedData;
    } catch (error) {
      console.error("❌ Failed to fetch IP location:", error);
      // Fallback: US
      return {
        ip: "unknown",
        country: "United States",
        countryCode: "US",
        currency: "USD",
        currencySymbol: "$",
        timezone: "America/New_York",
      };
    }
  }

  /** 🔄 مسح الـ Cache */
  clearCache(): void {
    this.cachedData = null;
  }
}

export const ipService = IpService.getInstance();
