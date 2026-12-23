// src/lib/currency-status.ts
// حالة العملة (مفعّلة/مقفولة) زي ما بترجع في check-auth بعد POST /wallets/currency-status.
// الباك ممكن يرجّعها 0/1 أو true/false أو "0"/"1"؛ ولو مش موجودة يبقى العملة مفعّلة.

export function isCurrencyActive(entry: unknown): boolean {
  if (!entry || typeof entry !== "object") return true;
  const row = entry as Record<string, unknown>;
  const value = row["active"] ?? row["is_active"] ?? row["status"];
  if (value === undefined || value === null || value === "") return true;
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  const text = String(value).trim().toLowerCase();
  return !["0", "false", "inactive", "disabled", "off"].includes(text);
}

/**
 * الأرصدة اللي تتعرض (الشريط اللي فوق وكروت الداشبورد): العملة لازم تكون
 * مفعّلة (ده متفلتر قبل كده في user.balances) ورصيدها أكبر من صفر.
 */
export function shownBalances<T extends { balance: string | number }>(
  balances: readonly T[] | null | undefined,
): T[] {
  return (balances ?? []).filter((b) => Number(b.balance) > 0);
}
