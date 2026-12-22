// src/models/partner.model.ts
import type { Network } from "@/services/network.service";
import type { Partner } from "@/services/partner.service";

/**
 * 🧩 Partner Model — بيغلّف بيانات الـ API ويحط منطق العرض والبحث في مكان واحد
 * (قبل كده كان مكرر داخل الصفحات).
 */
export class PartnerModel {
  private constructor(private readonly dto: Partner) {}

  static from(dto: Partner): PartnerModel {
    return new PartnerModel(dto);
  }

  static fromList(list: readonly Partner[]): PartnerModel[] {
    return list.map((dto) => PartnerModel.from(dto));
  }

  get raw(): Partner {
    return this.dto;
  }

  get id(): number {
    return this.dto.id;
  }

  /** الاسم اللي بيظهر في الواجهة */
  get label(): string {
    return this.dto.displayName || this.dto.name;
  }

  get countryName(): string {
    return this.dto.country?.name || "N/A";
  }

  get countryFlag(): string | null {
    return this.dto.country?.flag || null;
  }

  get network(): Network | null {
    return this.dto.network ?? null;
  }

  get networkName(): string {
    return this.dto.network?.name || "";
  }

  get locationText(): string {
    return this.dto.city || this.dto.state || "N/A";
  }

  /** رقم العضو زي ما بيظهر في التصميم: LNF-2048 */
  get memberId(): string {
    return `LNF-${this.dto.id}`;
  }

  get isApproved(): boolean {
    return this.dto.status === "approved";
  }

  get statusLabel(): "Active" | "Inactive" {
    return this.isApproved ? "Active" : "Inactive";
  }

  get statusClasses(): string {
    return this.isApproved
      ? "bg-success-soft text-success"
      : "bg-warning-soft text-warning";
  }

  /** هل الشريك بيطابق نص البحث؟ (بنستخدمها في قائمة الـ payees) */
  matches(term: string): boolean {
    const query = term.trim().toLowerCase();
    if (!query) return true;
    const d = this.dto;
    const id = query.replace(/^(lnf-|#)/, "");
    if (String(d.id) === id) return true;
    return [
      d.network?.name,
      d.country?.name,
      d.name,
      d.displayName,
      d.email,
      d.email_company,
      d.phone,
      d.city,
      d.state,
      d.status,
    ].some((value) => value?.toLowerCase().includes(query));
  }
}
