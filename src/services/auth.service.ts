// src/services/auth.service.ts
import { BaseService } from "./base.service";
import { tokenService } from "./token.service";
import { UserMapper } from "@/models/user.mapper";
import type { User } from "@/types/auth.types";
import type { CheckAuthResponse, LoginResponse } from "@/types/auth-api.types";

class AuthService extends BaseService {
  protected readonly serviceName = "AuthService";
  private readonly USER_KEY = "user_data";

  /** 🔐 تسجيل الدخول — التوكن في Cookies، وبيانات المستخدم (غير الحساسة) في localStorage */
  async login(
    email: string,
    password: string,
  ): Promise<{ user: User; token: string }> {
    const data = await this.request("login", (http) =>
      http.post<LoginResponse>("/login/members", { email, password }),
    );

    const token = data.message.access_token;
    tokenService.setToken(token);

    const user = UserMapper.fromApi(data.message.data);
    this.setCurrentUser(user);

    return { user, token };
  }

  /** 🔍 التحقق من المصادقة — لو التوكن غير صالح بنمسحه */
  async checkAuth(): Promise<User | null> {
    if (!tokenService.getToken()) return null;

    try {
      const data = await this.request("checkAuth", (http) =>
        http.get<CheckAuthResponse>("/check-auth/members"),
      );

      if (data.result === "success" && data.message?.data) {
        const user = UserMapper.fromApi(data.message.data);
        this.setCurrentUser(user);
        return user;
      }
      return null;
    } catch {
      tokenService.removeToken();
      this.removeCurrentUser();
      return null;
    }
  }

  /** 🚪 تسجيل الخروج */
  logout(): void {
    tokenService.clearAll();
    this.removeCurrentUser();
  }

  setCurrentUser(user: User): void {
    try {
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    } catch (error) {
      this.logError("setCurrentUser", error);
    }
  }

  getCurrentUser(): User | null {
    try {
      const raw = localStorage.getItem(this.USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch (error) {
      this.logError("getCurrentUser", error);
      localStorage.removeItem(this.USER_KEY);
      return null;
    }
  }

  removeCurrentUser(): void {
    localStorage.removeItem(this.USER_KEY);
  }

  isAuthenticated(): boolean {
    return !!tokenService.getToken();
  }

  getUserRole(): string | null {
    return this.getCurrentUser()?.role || null;
  }
}

export const authService = new AuthService();
