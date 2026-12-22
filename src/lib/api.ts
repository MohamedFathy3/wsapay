// lib/api.ts
import axios, { AxiosError, type AxiosResponse } from "axios";
import { tokenService } from "@/services/token.service";

const API_BASE_URL = "/api";
export const API_DATA_MUTATED_EVENT = "app:api-data-mutated";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
});

// ✅ Interceptor لإضافة التوكن من Cookies
api.interceptors.request.use(
  (config) => {
    const token = tokenService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("🔐 Token added to request");
    }
    console.log(`📡 ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error),
);

// ✅ معالجة 401 Unauthorized
api.interceptors.response.use(
  (response) => {
    // الباك بيرجّع بعض الأخطاء بـ HTTP 200 و result: "error" (JsonResponse::respondError)،
    // فبنحوّلها لخطأ عشان الشاشة ماتقولش "تم" والعملية فشلت.
    const body = response.data as { result?: unknown; message?: unknown } | null;
    if (body && typeof body === "object" && body.result === "error") {
      const message =
        typeof body.message === "string" && body.message
          ? body.message
          : "The request could not be completed.";
      const failed = { ...response, status: 422 } as AxiosResponse;
      return Promise.reject(
        new AxiosError(message, "ERR_BAD_RESPONSE", response.config, response.request, failed),
      );
    }

    const method = response.config.method?.toUpperCase();
    const url = response.config.url || "";
    if (
      typeof window !== "undefined" &&
      ["POST", "PUT", "PATCH", "DELETE"].includes(method || "") &&
      !url.includes("/login/")
    ) {
      window.dispatchEvent(new Event(API_DATA_MUTATED_EVENT));
    }

    return response;
  },
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      console.log("🔐 Unauthorized - clearing session");
      tokenService.clearAll();

      // لو مش في صفحة login، حول عليها
      if (!window.location.pathname.includes("/")) {
        window.location.href = "/";
      }
    }
    return Promise.reject(error);
  },
);

export default api;
