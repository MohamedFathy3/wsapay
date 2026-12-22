// src/lib/api-error.ts
import axios from "axios";

interface ApiErrorBody {
  error?: string;
  message?: string;
  msg?: string;
  errors?: Record<string, string[] | string>;
}

/** أسماء الحقول زي ما الناس شايفاها، عشان الرسالة تقول الغلط فين */
const FIELD_LABELS: Record<string, string> = {
  name: "Company name",
  display_name: "Display name",
  email: "Email address",
  email_company: "Company email",
  phone: "Phone number",
  fax: "Fax",
  password: "Password",
  current_password: "Current password",
  password_confirmation: "Confirm password",
  address_one: "Address line 1",
  address_two: "Address line 2",
  city: "City",
  state: "State / Province",
  postal_code: "Postal code",
  country_id: "Country",
  network_id: "Network",
  logo: "Company logo",
  permission: "Permission level",
  amount: "Amount",
  currency: "Currency",
  to_user_id: "Recipient",
  description: "Reference",
  subject: "Subject",
  message: "Message",
  first_name_administrator: "First name",
  middle_name_administrator: "Middle name",
  last_name_administrator: "Last name",
  mobile_administrator: "Mobile number",
  phone_administrator: "Phone number",
  account_name: "Account name",
  account_number: "Account number",
  bank_name: "Bank name",
  swift: "SWIFT / BIC",
  iban: "IBAN",
};

export function fieldLabel(key: string): string {
  if (FIELD_LABELS[key]) return FIELD_LABELS[key];
  const words = key.replace(/[._]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** أخطاء الـ validation من Laravel (422): { field: أول رسالة } */
export function extractFieldErrors(error: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!axios.isAxiosError<ApiErrorBody>(error)) return out;
  const errors = error.response?.data?.errors;
  if (!errors || typeof errors !== "object") return out;
  for (const [key, value] of Object.entries(errors)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string" && first) out[key] = first;
  }
  return out;
}

/**
 * أنسب رسالة خطأ للناس. لو الخطأ في حقول، كل حقل بيظهر باسمه:
 * "Company email: The email company has already been taken."
 */
export function extractApiError(error: unknown, fallback = "Something went wrong"): string {
  const fields = extractFieldErrors(error);
  if (Object.keys(fields).length)
    return Object.entries(fields)
      .map(([key, message]) => `${fieldLabel(key)}: ${message}`)
      .join(" · ");

  if (axios.isAxiosError<ApiErrorBody>(error)) {
    if (!error.response)
      return "The server could not be reached. Check your connection and try again.";
    const body = error.response.data;
    const text =
      body && typeof body === "object" ? body.error || body.message || body.msg : undefined;
    if (text) return text;
    if (error.response.status === 401) return "Your session has expired. Please sign in again.";
    if (error.response.status === 403) return "You are not allowed to do this.";
    if (error.response.status >= 500)
      return `The server could not complete this request (${error.response.status}). Please try again.`;
    return error.message || fallback;
  }
  return error instanceof Error && error.message ? error.message : fallback;
}

/** يحط المؤشر على أول حقل فيه خطأ ويعمل scroll له */
export function focusFirstField(keys: readonly string[]): void {
  if (typeof document === "undefined") return;
  for (const key of keys) {
    const el = document.querySelector<HTMLElement>(`[name="${key}"], [data-field="${key}"]`);
    if (!el) continue;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.focus({ preventScroll: true });
    return;
  }
}
