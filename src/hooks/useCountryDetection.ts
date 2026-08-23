// src/hooks/useCountryDetection.ts
import { useState, useEffect } from "react";
import { ipService, IpInfo } from "@/services/ip.service";

export function useCountryDetection() {
  const [location, setLocation] = useState<IpInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const detectLocation = async () => {
      try {
        setIsLoading(true);
        // ✅ استخدام الـ GeoIP API الأول، ولو فشل يروح لـ ip-api.com
        const data = await ipService.getLocationViaGeoIP();
        setLocation(data);
        setError(null);
      } catch (err) {
        setError("Failed to detect location");
        console.error(err);
        
        // ✅ محاولة الطريقة البديلة
        try {
          const fallbackData = await ipService.getLocation();
          setLocation(fallbackData);
          setError(null);
        } catch (fallbackErr) {
          console.error("Fallback location failed:", fallbackErr);
        }
      } finally {
        setIsLoading(false);
      }
    };

    detectLocation();
  }, []);

  return { location, isLoading, error };
}