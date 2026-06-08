import type { Currency } from "@/types";

/**
 * Static, offline conversion ratios used purely for visual comparison.
 * Avoids any external network call to keep the app deployable on
 * GitHub Pages without a backend.
 */
const TO_EUR: Record<Currency, number> = {
  EUR: 1,
  USD: 0.92,
  GBP: 1.17,
  CHF: 1.04,
  CAD: 0.68,
};

export const CURRENCIES: Currency[] = ["EUR", "USD", "GBP", "CHF", "CAD"];

export const CURRENCY_SYMBOL: Record<Currency, string> = {
  EUR: "€",
  USD: "$",
  GBP: "£",
  CHF: "CHF",
  CAD: "C$",
};

export const convert = (
  amount: number,
  from: Currency,
  to: Currency
): number => {
  if (from === to) return amount;
  const eur = amount * TO_EUR[from];
  return eur / TO_EUR[to];
};

export const formatCurrency = (
  amount: number,
  currency: Currency,
  locale: string = "fr-FR"
): string => {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${CURRENCY_SYMBOL[currency]}`;
  }
};
