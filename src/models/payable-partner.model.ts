import { isCurrencyActive } from "@/lib/currency-status";
// src/models/payable-partner.model.ts

/** شكل عضو الـ API (ممكن يحتوي أرصدة وبيانات حساسة مش محتاجينها هنا) */
interface RawMember {
  id: number;
  name?: string;
  displayName?: string;
  email?: string;
  real_balances?: Array<{ currency: string }>;
}

/**
 * 🧩 PayablePartner — شريك قابل للدفع له.
 * بنشيل أي أرصدة/حسابات بنكية/معاملات من بيانات العضو ونحتفظ بأسماء العملات بس.
 */
export class PayablePartner {
  private constructor(
    readonly id: number,
    private readonly name: string,
    private readonly displayName: string,
    readonly email: string,
    readonly currencies: readonly string[],
    private readonly isStub: boolean,
  ) {}

  static fromApi(member: RawMember): PayablePartner {
    return new PayablePartner(
      member.id,
      member.name ?? "",
      member.displayName ?? "",
      member.email ?? "",
      (member.real_balances ?? [])
        .filter((b) => isCurrencyActive(b))
        .map((b) => b.currency),
      false,
    );
  }

  static fromApiList(list: readonly RawMember[]): PayablePartner[] {
    return list.map((m) => PayablePartner.fromApi(m));
  }

  /** بيانات مبدئية من الـ URL (قبل ما نلاقي الشريك في القوائم) */
  static stub(id: number, name: string | undefined): PayablePartner {
    return new PayablePartner(id, name ?? "", name ?? "", "", [], true);
  }

  get label(): string {
    return this.displayName || this.name;
  }

  get initial(): string {
    return this.displayName[0] || this.name[0] || "U";
  }

  get currenciesText(): string | null {
    return this.currencies.length > 0 ? this.currencies.join(", ") : null;
  }

  /** الشريك لسه بيانات مبدئية من الرابط (من غير إيميل) */
  get isFromLink(): boolean {
    return this.isStub;
  }
}
