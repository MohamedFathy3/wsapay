// src/services/profile.service.ts
import { BaseService } from "./base.service";

export interface UpdateProfileData {
  name?: string;
  display_name?: string;
  email_company?: string;
  phone?: string;
  address_one?: string;
  address_two?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  fax?: string;
  country_id?: number | string;
  network_id?: number | string;
  first_name_administrator?: string;
  middle_name_administrator?: string;
  last_name_administrator?: string;
  mobile_administrator?: string;
  email?: string;
  logo?: File | string | null;
}

export interface UpdatePasswordData {
  current_password: string;
  password: string;
  password_confirmation: string;
}

class ProfileService extends BaseService {
  protected readonly serviceName = "ProfileService";

  /**
   * تحديث بيانات البروفايل — POST /api/profile/update
   * بنستخدم FormData عشان نقدر نرفع اللوجو.
   */
  updateProfile(data: UpdateProfileData): Promise<UpdateProfileData> {
    const formData = this.toFormData(data);
    return this.request("updating profile", (http) =>
      http.post<UpdateProfileData>("/profile/update", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    );
  }

  /** تغيير كلمة المرور — POST /api/profile/update-password */
  updatePassword(data: UpdatePasswordData): Promise<UpdatePasswordData> {
    return this.request("updating password", (http) =>
      http.post<UpdatePasswordData>("/profile/update-password", data),
    );
  }

  /** بيحوّل الـ object لـ FormData ويتجاهل القيم الفاضية */
  private toFormData(data: UpdateProfileData): FormData {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") return;
      formData.append(key, key === "logo" && value instanceof File ? value : String(value));
    });
    return formData;
  }
}

export const profileService = new ProfileService();
