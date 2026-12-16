// src/models/dashboard-stats.model.ts
import type { User } from "@/types/auth.types";
import type {
  ReportTransaction,
  TransferReportResponse,
} from "@/types/dashboard.types";

type Report = TransferReportResponse["summary"];
type RecentTransaction = NonNullable<User["lastTransactions"]>[number];
type StatusSource = ReadonlyArray<{ status?: string | undefined }>;

/**
 * 🧩 DashboardStats — بيحسب كل أرقام الداشبورد (الشهر الحالي، المستلم/المرسل، التنبيهات)
 * من تقرير الـ API، وبيرجع للـ lastTransactions لو التقرير مش متاح.
 */
export class DashboardStats {
  constructor(
    private readonly user: User | null,
    private readonly report: Report | null,
    private readonly reportRows: readonly ReportTransaction[],
    private readonly reportTotal: number,
  ) {}

  private get recent(): readonly RecentTransaction[] {
    return this.user?.lastTransactions ?? [];
  }

  get balances() {
    return this.user?.balances ?? [];
  }

  get zeroBalances() {
    return this.balances.filter((b) => parseFloat(b.balance) === 0);
  }

  get hasZeroBalance(): boolean {
    return this.zeroBalances.length > 0;
  }

  get isProfileComplete(): boolean {
    const u = this.user;
    return Boolean(
      u?.address_one &&
      u.city &&
      u.state &&
      u.postalCode &&
      u.first_name_administrator,
    );
  }

  get pendingTransfer() {
    return this.user?.pendingTransfer ?? null;
  }

  get alertCount(): number {
    return (
      (this.pendingTransfer ? 1 : 0) +
      (this.isProfileComplete ? 0 : 1) +
      (this.hasZeroBalance ? 1 : 0)
    );
  }

  get monthLabel(): string {
    return (
      this.report?.month ??
      new Date().toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    );
  }

  get totalTransactions(): number {
    return this.report ? this.reportTotal : this.recent.length;
  }

  // ⚠️ الـ API مش بيرجّع تقسيم approved/pending داخل summary، فبنحسبه من صفحة الـ data
  // (تقريبي). لو عايز رقم دقيق لازم الباك إند يضيفه في summary.
  private get statusSource(): StatusSource {
    return this.report ? this.reportRows : this.recent;
  }

  get pendingCount(): number {
    return this.statusSource.filter((t) => t.status === "pending").length;
  }

  get totalReceived(): number {
    if (this.report) {
      return (
        (this.report.types.deposit?.amount || 0) +
        (this.report.types.add?.amount || 0)
      );
    }
    return this.sumRecent(["add", "deposit"]);
  }

  get totalSent(): number {
    if (this.report) {
      return (
        (this.report.types.withdraw?.amount || 0) +
        (this.report.types.transfer?.amount || 0)
      );
    }
    return this.sumRecent(["withdraw", "transfer"]);
  }

  /** آخر 14 يوم بس عشان الشارت ميبقاش مزنوق */
  get chartData() {
    return (this.report?.daily ?? []).slice(-14);
  }

  get chartMax(): number {
    return Math.max(...this.chartData.map((d) => d.transactions), 1);
  }

  private sumRecent(types: string[]): number {
    return this.recent
      .filter((t) => types.includes(t.type))
      .reduce((sum, t) => sum + parseFloat(t.amount || "0"), 0);
  }

  /** الإشارة واللون للصف في Recent Activity */
  static direction(type: string): { sign: "+" | "-"; colorClass: string } {
    return type === "withdraw" || type === "transfer"
      ? { sign: "-", colorClass: "text-destructive" }
      : { sign: "+", colorClass: "text-success" };
  }
}
