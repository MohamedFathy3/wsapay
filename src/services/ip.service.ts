// src/services/ip.service.ts
import { getGeoIP } from "@/lib/geoip.server";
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
        currency: this.getCurrencyFromCountry(data.countryCode),
        currencySymbol: this.getCurrencySymbol(data.countryCode),
        timezone: data.timezone,
      };

      console.log("📍 IP Location detected:", this.cachedData);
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

  /**
   * 💰 جلب العملة حسب كود الدولة
   */
  private getCurrencyFromCountry(countryCode: string): string {
    const currencyMap: Record<string, string> = {
      US: "USD",
      GB: "GBP",
      EG: "EGP",
      EU: "EUR",
      AE: "AED",
      SA: "SAR",
      KW: "KWD",
      QA: "QAR",
      JO: "JOD",
      LB: "LBP",
      DE: "EUR",
      FR: "EUR",
      IT: "EUR",
      ES: "EUR",
      PT: "EUR",
      NL: "EUR",
      BE: "EUR",
      AT: "EUR",
      FI: "EUR",
      IE: "EUR",
      GR: "EUR",
      LU: "EUR",
      MT: "EUR",
      SK: "EUR",
      SI: "EUR",
      CY: "EUR",
      LV: "EUR",
      LT: "EUR",
      EE: "EUR",
      HR: "EUR",
      CZ: "CZK",
      DK: "DKK",
      SE: "SEK",
      NO: "NOK",
      CH: "CHF",
      PL: "PLN",
      HU: "HUF",
      RO: "RON",
      BG: "BGN",
      TR: "TRY",
      RU: "RUB",
      UA: "UAH",
      BY: "BYN",
      KZ: "KZT",
      CN: "CNY",
      JP: "JPY",
      KR: "KRW",
      IN: "INR",
      BR: "BRL",
      MX: "MXN",
      AR: "ARS",
      CL: "CLP",
      CO: "COP",
      PE: "PEN",
      ZA: "ZAR",
      NG: "NGN",
      KE: "KES",
      TZ: "TZS",
      GH: "GHS",
      MA: "MAD",
      TN: "TND",
      DZ: "DZD",
      IL: "ILS",
      PK: "PKR",
      BD: "BDT",
      VN: "VND",
      TH: "THB",
      MY: "MYR",
      SG: "SGD",
      PH: "PHP",
      ID: "IDR",
      AU: "AUD",
      NZ: "NZD",
      CA: "CAD",
    };
    return currencyMap[countryCode] || "USD";
  }

  /**
   * 💰 جلب رمز العملة حسب كود الدولة
   */
  private getCurrencySymbol(countryCode: string): string {
    const symbolMap: Record<string, string> = {
      US: "$",
      GB: "£",
      EG: "ج.م",
      EU: "€",
      AE: "د.إ",
      SA: "ر.س",
      KW: "د.ك",
      QA: "ر.ق",
      JO: "د.أ",
      LB: "ل.ل",
      DE: "€",
      FR: "€",
      IT: "€",
      ES: "€",
      PT: "€",
      NL: "€",
      BE: "€",
      AT: "€",
      FI: "€",
      IE: "€",
      GR: "€",
      LU: "€",
      MT: "€",
      SK: "€",
      SI: "€",
      CY: "€",
      LV: "€",
      LT: "€",
      EE: "€",
      HR: "€",
      CZ: "Kč",
      DK: "kr",
      SE: "kr",
      NO: "kr",
      CH: "Fr",
      PL: "zł",
      HU: "Ft",
      RO: "lei",
      BG: "лв",
      TR: "₺",
      RU: "₽",
      UA: "₴",
      BY: "Br",
      KZ: "₸",
      CN: "¥",
      JP: "¥",
      KR: "₩",
      IN: "₹",
      BR: "R$",
      MX: "$",
      AR: "$",
      CL: "$",
      CO: "$",
      PE: "S/",
      ZA: "R",
      NG: "₦",
      KE: "KSh",
      TZ: "TSh",
      GH: "₵",
      MA: "د.م.",
      TN: "د.ت",
      DZ: "د.ج",
      IL: "₪",
      PK: "₨",
      BD: "৳",
      VN: "₫",
      TH: "฿",
      MY: "RM",
      SG: "S$",
      PH: "₱",
      ID: "Rp",
      AU: "$",
      NZ: "$",
      CA: "$",
    };
    return symbolMap[countryCode] || "$";
  }

  /**
   * 🔄 مسح الـ Cache
   */
  clearCache(): void {
    this.cachedData = null;
  }
}

export const ipService = IpService.getInstance();