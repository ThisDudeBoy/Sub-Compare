export type Currency = "EUR" | "USD" | "GBP" | "CHF" | "CAD";

export type Frequency =
  | "weekly"
  | "monthly"
  | "quarterly"
  | "biannual"
  | "yearly";

export type CategoryId =
  | "streaming"
  | "music"
  | "cloud"
  | "ai"
  | "vpn"
  | "gaming"
  | "telecom"
  | "internet"
  | "other";

export interface Category {
  id: CategoryId;
  labelKey: string;
  color: string;
}

export interface Subscription {
  id: string;
  name: string;
  price: number;
  currency: Currency;
  frequency: Frequency;
  category: CategoryId;
  /** ISO date (YYYY-MM-DD) of the first payment. */
  startDate: string;
  /** ISO date (YYYY-MM-DD) of the next renewal. */
  renewalDate: string;
  /** SVG markup or URL to a logo. */
  logo?: string;
  description?: string;
  /** Optional historical price points to detect price increases. */
  priceHistory?: PricePoint[];
  notes?: string;
  active?: boolean;
}

export interface PricePoint {
  date: string;
  price: number;
  currency: Currency;
}

export interface CatalogService {
  id: string;
  name: string;
  category: CategoryId;
  estimatedPrice: number;
  currency: Currency;
  frequency: Frequency;
  description?: string;
  logo: string;
}

export type ThemePreference = "light" | "dark" | "system";
export type Language = "fr" | "en";
export type DateFormat = "dd/MM/yyyy" | "MM/dd/yyyy" | "yyyy-MM-dd";

export interface Settings {
  defaultCurrency: Currency;
  theme: ThemePreference;
  language: Language;
  dateFormat: DateFormat;
  /** Number of days before renewal to trigger an alert. */
  renewalAlertDays: number;
  /** Threshold (months) before flagging a subscription as forgotten. */
  forgottenThresholdMonths: number;
}

export type AlertType =
  | "renewal_soon"
  | "forgotten"
  | "price_increase"
  | "duplicate";

export interface Alert {
  id: string;
  type: AlertType;
  subscriptionId: string;
  subscriptionName: string;
  message: string;
  severity: "info" | "warning" | "critical";
  /** ISO date associated with the alert (e.g. renewal date). */
  date?: string;
  meta?: Record<string, string | number>;
}

export interface ComparisonRow {
  id: string;
  name: string;
  monthly: number;
  yearly: number;
  currency: Currency;
  diffMonthly: number;
  diffPercent: number;
  cheapest: boolean;
}

export interface CategoryStat {
  category: CategoryId;
  label: string;
  monthly: number;
  yearly: number;
  count: number;
  color: string;
}

export interface ForecastPoint {
  month: string;
  spend: number;
  cumulative: number;
}

export interface FinancialHealth {
  score: number;
  rating: "excellent" | "good" | "fair" | "poor";
  factors: { label: string; impact: number }[];
}

export interface ExportPayload {
  version: 1;
  exportedAt: string;
  settings: Settings;
  subscriptions: Subscription[];
}
