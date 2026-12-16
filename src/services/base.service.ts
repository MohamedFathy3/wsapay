// src/services/base.service.ts
import axios, { type AxiosInstance, type AxiosResponse } from "axios";
import api from "@/lib/api";

/** شكل أي قائمة بتتجاب بـ POST مع filters و pagination */
export interface ListQuery<F extends object = Record<string, unknown>> {
  filters?: F;
  orderBy?: string;
  orderByDirection?: "asc" | "desc";
  perPage?: number;
  paginate?: boolean | number;
  page?: number;
}

export interface ListPayload<F extends object = Record<string, unknown>> {
  filters: F;
  orderBy: string;
  orderByDirection: "asc" | "desc";
  perPage: number;
  paginate: boolean | number;
  page?: number;
}

/** نتيجة العمليات اللي الواجهة بتعرض رسالتها مباشرة (toast) */
export interface ServiceResult {
  success: boolean;
  message: string;
}

/**
 * 🧱 الأب لكل الـ services.
 *
 * بيجمع الحاجات اللي كانت متكررة في كل service:
 *  - الـ axios instance
 *  - تسجيل الأخطاء بشكل موحد
 *  - بناء payload القوائم (filters / orderBy / pagination)
 *  - تحويل العملية لـ { success, message }
 */
export abstract class BaseService {
  protected readonly http: AxiosInstance = api;

  /** اسم الـ service — بيظهر في لوج الأخطاء */
  protected abstract readonly serviceName: string;

  /** ينفّذ طلب ويرجّع الـ data. لو فشل: يسجّل الخطأ ويعيد رميه. */
  protected async request<T>(
    label: string,
    run: (http: AxiosInstance) => Promise<AxiosResponse<T>>,
  ): Promise<T> {
    try {
      const response = await run(this.http);
      return response.data;
    } catch (error) {
      this.logError(label, error);
      throw error;
    }
  }

  /** زي request بس لو فشل بيرجّع قيمة افتراضية بدل ما يرمي الخطأ. */
  protected async requestOr<T>(
    label: string,
    run: (http: AxiosInstance) => Promise<AxiosResponse<T>>,
    fallback: T,
  ): Promise<T> {
    try {
      return await this.request(label, run);
    } catch {
      return fallback;
    }
  }

  /** يجيب قائمة (POST) بنفس الـ payload القياسي. */
  protected postList<R, F extends object = Record<string, unknown>>(
    label: string,
    endpoint: string,
    query: ListQuery<F> = {},
    defaults: { perPage?: number } = {},
  ): Promise<R> {
    const payload = this.buildListPayload(query, defaults);
    return this.request<R>(label, (http) => http.post<R>(endpoint, payload));
  }

  protected buildListPayload<F extends object = Record<string, unknown>>(
    query: ListQuery<F> = {},
    defaults: { perPage?: number } = {},
  ): ListPayload<F> {
    return {
      filters: query.filters ?? ({} as F),
      orderBy: query.orderBy || "id",
      orderByDirection: query.orderByDirection || "desc",
      perPage: query.perPage || defaults.perPage || 10,
      paginate: query.paginate !== undefined ? query.paginate : 1,
      ...(query.page ? { page: query.page } : {}),
    };
  }

  /** ينفّذ عملية ويحوّلها لـ { success, message } (من غير ما يرمي خطأ). */
  protected async toResult(
    label: string,
    run: (http: AxiosInstance) => Promise<AxiosResponse<{ message?: string }>>,
    messages: { success: string; failure: string },
  ): Promise<ServiceResult> {
    try {
      const response = await run(this.http);
      return { success: true, message: response.data?.message || messages.success };
    } catch (error) {
      this.logError(label, error);
      return { success: false, message: this.errorMessage(error, messages.failure) };
    }
  }

  /** رسالة الخطأ من الـ API لو موجودة، وإلا الرسالة الافتراضية. */
  protected errorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError<{ message?: string }>(error)) {
      return error.response?.data?.message || fallback;
    }
    return fallback;
  }

  protected logError(label: string, error: unknown): void {
    console.error(`❌ [${this.serviceName}] ${label}:`, error);
  }
}
