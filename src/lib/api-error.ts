// src/lib/api-error.ts
import axios from "axios";

interface ApiErrorBody {
  error?: string;
  message?: string;
  msg?: string;
}

/** بيطلع أنسب رسالة خطأ من response الـ API (error ← message ← msg ← رسالة الـ exception) */
export function extractApiError(
  error: unknown,
  fallback = "Something went wrong",
): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const body = error.response?.data;
    return (
      body?.error || body?.message || body?.msg || error.message || fallback
    );
  }
  return error instanceof Error && error.message ? error.message : fallback;
}
