// src/services/dashboard.service.ts
import { BaseService } from "./base.service";

export interface DashboardReportQuery {
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  currency: string;
}

/** GET /api/dashboard/report */
export interface DashboardReport {
  success: boolean;
  filters: { start_date: string; end_date: string; currency: string };
  statistics: {
    payments_sent: number;
    payments_received: number;
    completed_payments: number;
    active_trading_partners: number;
  };
  balance: { amount: number; currency: string };
  /** يوم بيوم: المرسل والمستلم */
  chart: Array<{ date: string; sent: number | string; received: number | string }>;
}

class DashboardService extends BaseService {
  protected readonly serviceName = "DashboardService";

  /** 📊 إحصائيات وشارت الصفحة الرئيسية للعضو */
  getReport(query: DashboardReportQuery): Promise<DashboardReport> {
    return this.request<DashboardReport>("fetching dashboard report", (http) =>
      http.get<DashboardReport>("/dashboard/report", { params: query }),
    );
  }
}

export const dashboardService = new DashboardService();
