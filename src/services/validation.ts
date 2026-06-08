import type { Subscription, Currency, Frequency, CategoryId } from "@/types";

const CURRENCIES = new Set<Currency>(["EUR", "USD", "GBP", "CHF", "CAD"]);
const FREQS = new Set<Frequency>([
  "weekly",
  "monthly",
  "quarterly",
  "biannual",
  "yearly",
]);
const CATS = new Set<CategoryId>([
  "streaming",
  "music",
  "cloud",
  "ai",
  "vpn",
  "gaming",
  "telecom",
  "internet",
  "other",
]);

const isISODate = (s: unknown): s is string =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);

const isNonEmptyString = (s: unknown): s is string =>
  typeof s === "string" && s.trim().length > 0;

const isNumber = (n: unknown): n is number =>
  typeof n === "number" && Number.isFinite(n);

const isOptionalString = (s: unknown): s is string | undefined =>
  s === undefined || typeof s === "string";

const isOptionalBoolean = (s: unknown): s is boolean | undefined =>
  s === undefined || typeof s === "boolean";

const isOptionalStringArray = (a: unknown): a is string[] | undefined => {
  if (a === undefined) return true;
  return Array.isArray(a) && a.every((x) => typeof x === "string");
};

export interface ValidationResult {
  valid: Subscription[];
  errors: string[];
}

/**
 * Defensively validate subscriptions coming from an external source
 * (import file, gist, …). Invalid entries are skipped and reported so
 * the user knows what was dropped.
 */
export const validateSubscriptions = (input: unknown): ValidationResult => {
  const errors: string[] = [];
  const out: Subscription[] = [];

  if (!Array.isArray(input)) {
    errors.push("Expected an array of subscriptions");
    return { valid: out, errors };
  }

  input.forEach((item, idx) => {
    if (!item || typeof item !== "object") {
      errors.push(`#${idx}: not an object`);
      return;
    }
    const r = item as Record<string, unknown>;

    if (!isNonEmptyString(r.id)) {
      errors.push(`#${idx}: missing id`);
      return;
    }
    if (!isNonEmptyString(r.name)) {
      errors.push(`#${idx}: missing name`);
      return;
    }
    if (!isNumber(r.price) || r.price < 0) {
      errors.push(`#${idx}: invalid price`);
      return;
    }
    if (!CURRENCIES.has(r.currency as Currency)) {
      errors.push(`#${idx}: invalid currency "${String(r.currency)}"`);
      return;
    }
    if (!FREQS.has(r.frequency as Frequency)) {
      errors.push(`#${idx}: invalid frequency "${String(r.frequency)}"`);
      return;
    }
    if (!CATS.has(r.category as CategoryId)) {
      errors.push(`#${idx}: invalid category "${String(r.category)}"`);
      return;
    }
    if (!isISODate(r.startDate)) {
      errors.push(`#${idx}: invalid startDate`);
      return;
    }
    if (!isISODate(r.renewalDate)) {
      errors.push(`#${idx}: invalid renewalDate`);
      return;
    }

    if (!isOptionalString(r.logo)) {
      errors.push(`#${idx}: invalid logo`);
      return;
    }
    if (!isOptionalString(r.description)) {
      errors.push(`#${idx}: invalid description`);
      return;
    }
    if (!isOptionalBoolean(r.active)) {
      errors.push(`#${idx}: invalid active flag`);
      return;
    }
    if (!isOptionalBoolean(r.pinned)) {
      errors.push(`#${idx}: invalid pinned flag`);
      return;
    }
    if (!isOptionalStringArray(r.tags)) {
      errors.push(`#${idx}: invalid tags`);
      return;
    }
    if (!isOptionalBoolean(r.trial)) {
      errors.push(`#${idx}: invalid trial flag`);
      return;
    }
    if (r.trialEndDate !== undefined && !isISODate(r.trialEndDate)) {
      errors.push(`#${idx}: invalid trialEndDate`);
      return;
    }

    out.push({
      id: r.id,
      name: r.name,
      price: r.price,
      currency: r.currency as Currency,
      frequency: r.frequency as Frequency,
      category: r.category as CategoryId,
      startDate: r.startDate,
      renewalDate: r.renewalDate,
      logo: r.logo as string | undefined,
      description: r.description as string | undefined,
      notes: typeof r.notes === "string" ? r.notes : undefined,
      active: (r.active as boolean | undefined) ?? true,
      pinned: r.pinned as boolean | undefined,
      tags: r.tags as string[] | undefined,
      trial: r.trial as boolean | undefined,
      trialEndDate: r.trialEndDate as string | undefined,
      priceHistory: Array.isArray(r.priceHistory)
        ? (r.priceHistory as Subscription["priceHistory"])
        : undefined,
    });
  });

  return { valid: out, errors };
};
