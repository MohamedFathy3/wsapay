// src/services/notification.service.ts
import { BaseService } from "./base.service";

export interface Notification {
  id: number;
  user_id: number;
  user_name: string;
  from_user_id: number | null;
  from_user_name: string | null;
  to_user_id: number | null;
  to_user_name: string | null;
  amount: string;
  currency: string;
  type: string;
  description: string;
  status: string;
  read: number;
  created_at: string;
  updated_at: string;
}

export interface NotificationsResponse {
  data: Notification[];
  meta?: { total?: number; last_page?: number; current_page?: number };
  [key: string]: unknown;
}

class NotificationService extends BaseService {
  protected readonly serviceName = "NotificationService";

  /** ✅ جلب الإشعارات — user_id جوه filters */
  getNotifications(userId: number, filters?: { read?: number }): Promise<NotificationsResponse> {
    return this.postList<NotificationsResponse>(
      "fetching notifications",
      "/transactions-member/index",
      { filters: { read: filters?.read ?? 0, user_id: userId }, perPage: 10 },
    );
  }

  /** ✅ عدد الإشعارات غير المقروءة */
  async getUnreadCount(userId: number): Promise<number> {
    const response = await this.requestOr<NotificationsResponse | null>(
      "fetching unread count",
      (http) =>
        http.post<NotificationsResponse>("/transactions-member/index", {
          filters: { read: 0, user_id: userId },
          perPage: 1,
          paginate: 0,
        }),
      null,
    );
    return response?.meta?.total || 0;
  }

  /** ✅ تحديد إشعار كمقروء */
  markAsRead(notificationId: number): Promise<unknown> {
    return this.request("marking notification as read", (http) =>
      http.post(`/wallet-transactions/${notificationId}/read`),
    );
  }

  /** ✅ تحديد كل الإشعارات كمقروءة */
  async markAllAsRead(userId: number): Promise<void> {
    // الباك مالوش read-all: بنجيب غير المقروء ونعلّم كل واحد بـ /wallet-transactions/{id}/read
    const unread = await this.postList<NotificationsResponse>(
      "fetching unread notifications",
      "/transactions-member/index",
      { filters: { read: 0, user_id: userId }, paginate: 0 },
    );
    const ids = (unread.data ?? []).map((item) => Number(item.id)).filter(Boolean);
    await Promise.all(ids.map((id) => this.markAsRead(id)));
  }
}

export const notificationService = new NotificationService();
