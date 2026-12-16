// src/services/base.admin.service.ts
import type { ApiListResponse, ApiResponse } from "@/types/admin";
import { BaseService, type ListQuery } from "./base.service";

export type FilterParams = Record<string, unknown>;

export interface PaginationParams extends ListQuery {
  delete?: boolean;
}

/**
 * 🔥 Base CRUD Service — Template Method:
 * أي resource بيورّث منه ويحدد الـ endpoint بس، ويحصل على getAll/getById/create/update/delete.
 */
export abstract class BaseAdminService<
  T,
  CreateDto = unknown,
  UpdateDto = unknown,
> extends BaseService {
  protected abstract readonly endpoint: string;
  protected abstract readonly resourceName: string;

  protected get serviceName(): string {
    return this.resourceName;
  }

  /** 📥 جلب كل البيانات مع Pagination و Filtering */
  getAll(params: PaginationParams = {}): Promise<ApiListResponse<T>> {
    const payload = {
      ...this.buildListPayload(params),
      delete: params.delete || false,
      paginate: true,
    };
    return this.request(`getAll ${this.endpoint}`, (http) =>
      http.post<ApiListResponse<T>>(`/${this.endpoint}/index`, payload),
    );
  }

  /** 📥 جلب عنصر واحد بالـ ID */
  getById(id: number): Promise<ApiResponse<T>> {
    return this.request(`getById ${this.endpoint}`, (http) =>
      http.get<ApiResponse<T>>(`/${this.endpoint}/${id}`),
    );
  }

  /** ➕ إنشاء عنصر جديد */
  create(data: CreateDto): Promise<ApiResponse<T>> {
    return this.request(`create ${this.endpoint}`, (http) =>
      http.post<ApiResponse<T>>(`/${this.endpoint}`, data),
    );
  }

  /** ✏️ تحديث عنصر */
  update(id: number, data: UpdateDto): Promise<ApiResponse<T>> {
    return this.request(`update ${this.endpoint}`, (http) =>
      http.put<ApiResponse<T>>(`/${this.endpoint}/${id}`, data),
    );
  }

  /** 🗑️ حذف عنصر */
  delete(id: number): Promise<{ success: boolean; message: string }> {
    return this.deleteMany([id]);
  }

  /** 🗑️ حذف عدة عناصر */
  async deleteMany(ids: number[]): Promise<{ success: boolean; message: string }> {
    const data = await this.request<{ status?: number; message?: string }>(
      `delete ${this.endpoint}`,
      (http) => http.delete(`/${this.endpoint}/delete`, { data: this.buildDeleteBody(ids) }),
    );
    return {
      success: data.status === 200,
      message: data.message || `${this.resourceName} deleted successfully`,
    };
  }

  /** 🔄 تفعيل / إلغاء تفعيل */
  toggleStatus(id: number, active: boolean): Promise<ApiResponse<T>> {
    return this.update(id, { active } as unknown as UpdateDto);
  }

  /** كل resource ممكن يغيّر شكل body الحذف لو الـ API عنده مختلف */
  protected buildDeleteBody(ids: number[]): Record<string, unknown> {
    return { items: ids };
  }
}
