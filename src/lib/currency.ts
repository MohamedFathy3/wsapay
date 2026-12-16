import { DollarSign, Euro, PoundSterling } from "lucide-react";

export const CURRENCY_ICON = {
  USD: DollarSign,
  EUR: Euro,
  GBP: PoundSterling,
} as const;
export const CURRENCY_SYMBOL = { USD: "$", EUR: "€", GBP: "£" } as const;
export const CURRENCY_COLORS = {
  USD: "text-blue-600",
  EUR: "text-purple-600",
  GBP: "text-green-600",
} as const;

type Known = "USD" | "EUR" | "GBP";
const isKnown = (c: string): c is Known => c in CURRENCY_SYMBOL;

export const currencyIcon = (c: string) =>
  isKnown(c) ? CURRENCY_ICON[c] : DollarSign;
export const currencySymbol = (c: string) =>
  isKnown(c) ? CURRENCY_SYMBOL[c] : "$";
export const currencyColor = (c: string) =>
  isKnown(c) ? CURRENCY_COLORS[c] : "text-foreground";
