// src/lib/geoip.server.ts
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

export const getGeoIP = createServerFn({ method: "GET" }).handler(async () => {
  const request = getRequest();

  const ip =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown";

  try {
    const devIp = ip === "unknown" || ip === "::1" ? "196.151.163.218" : ip;
    const res = await fetch(`http://ip-api.com/json/${devIp}`);
    const data = await res.json();

    if (data.status === "fail") throw new Error(data.message);

    return {
      ip: data.query,
      country: data.country,
      countryCode: data.countryCode,
      timezone: data.timezone,
    };
  } catch (error) {
    console.error("GeoIP error:", error);
    return {
      ip: "unknown",
      country: "United States",
      countryCode: "US",
      timezone: "America/New_York",
    };
  }
});