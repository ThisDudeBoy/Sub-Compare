import type { Frequency } from "@/types";

/** Convert any subscription price to its monthly equivalent. */
export const toMonthly = (price: number, frequency: Frequency): number => {
  switch (frequency) {
    case "weekly":
      return (price * 52) / 12;
    case "monthly":
      return price;
    case "quarterly":
      return price / 3;
    case "biannual":
      return price / 6;
    case "yearly":
      return price / 12;
  }
};

/** Convert any subscription price to its yearly equivalent. */
export const toYearly = (price: number, frequency: Frequency): number => {
  switch (frequency) {
    case "weekly":
      return price * 52;
    case "monthly":
      return price * 12;
    case "quarterly":
      return price * 4;
    case "biannual":
      return price * 2;
    case "yearly":
      return price;
  }
};

export const FREQUENCY_OPTIONS: { value: Frequency; labelKey: string }[] = [
  { value: "weekly", labelKey: "frequency.weekly" },
  { value: "monthly", labelKey: "frequency.monthly" },
  { value: "quarterly", labelKey: "frequency.quarterly" },
  { value: "biannual", labelKey: "frequency.biannual" },
  { value: "yearly", labelKey: "frequency.yearly" },
];

/** Number of months between renewals. */
export const monthsPerCycle = (frequency: Frequency): number => {
  switch (frequency) {
    case "weekly":
      return 12 / 52;
    case "monthly":
      return 1;
    case "quarterly":
      return 3;
    case "biannual":
      return 6;
    case "yearly":
      return 12;
  }
};
