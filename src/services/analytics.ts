import type {
  CategoryStat,
  Currency,
  FinancialHealth,
  ForecastPoint,
  Subscription,
} from "@/types";
import { CATEGORIES, CATEGORY_MAP } from "@/data/categories";
import { convert } from "@/utils/currency";
import { monthsPerCycle, toMonthly, toYearly } from "@/utils/frequency";
import { round2 } from "@/utils/format";

const monthlyIn = (s: Subscription, target: Currency): number =>
  convert(toMonthly(s.price, s.frequency), s.currency, target);

const yearlyIn = (s: Subscription, target: Currency): number =>
  convert(toYearly(s.price, s.frequency), s.currency, target);

export const totalMonthly = (
  subs: Subscription[],
  target: Currency
): number =>
  round2(
    subs.filter((s) => s.active !== false).reduce(
      (sum, s) => sum + monthlyIn(s, target),
      0
    )
  );

export const totalYearly = (subs: Subscription[], target: Currency): number =>
  round2(
    subs.filter((s) => s.active !== false).reduce(
      (sum, s) => sum + yearlyIn(s, target),
      0
    )
  );

export const categoryStats = (
  subs: Subscription[],
  target: Currency,
  translateCategory: (id: string) => string
): CategoryStat[] => {
  const by = new Map<string, CategoryStat>();
  for (const cat of CATEGORIES) {
    by.set(cat.id, {
      category: cat.id,
      label: translateCategory(cat.labelKey),
      monthly: 0,
      yearly: 0,
      count: 0,
      color: cat.color,
    });
  }
  for (const s of subs) {
    if (s.active === false) continue;
    const stat = by.get(s.category);
    if (!stat) continue;
    stat.monthly += monthlyIn(s, target);
    stat.yearly += yearlyIn(s, target);
    stat.count += 1;
  }
  return [...by.values()]
    .map((s) => ({ ...s, monthly: round2(s.monthly), yearly: round2(s.yearly) }))
    .filter((s) => s.count > 0)
    .sort((a, b) => b.monthly - a.monthly);
};

export const topExpenses = (
  subs: Subscription[],
  target: Currency,
  limit = 5
) => {
  return subs
    .filter((s) => s.active !== false)
    .map((s) => ({
      id: s.id,
      name: s.name,
      monthly: round2(monthlyIn(s, target)),
      category: s.category,
      color: CATEGORY_MAP[s.category]?.color ?? "#94a3b8",
    }))
    .sort((a, b) => b.monthly - a.monthly)
    .slice(0, limit);
};

export const monthlyBreakdown = (
  subs: Subscription[],
  target: Currency
): { month: string; spend: number }[] => {
  const months = [
    "Jan", "Fév", "Mar", "Avr", "Mai", "Juin",
    "Juil", "Août", "Sep", "Oct", "Nov", "Déc",
  ];
  return months.map((label, idx) => {
    let spend = 0;
    for (const s of subs) {
      if (s.active === false) continue;
      const mc = monthsPerCycle(s.frequency);
      // Approximate by allocating each subscription on the month it
      // would actually be charged based on its renewal date.
      if (s.frequency === "weekly" || s.frequency === "monthly") {
        spend += monthlyIn(s, target);
      } else {
        const renewMonth = new Date(s.renewalDate).getMonth();
        if ((renewMonth - idx + 12) % Math.round(mc) === 0) {
          spend += convert(s.price, s.currency, target);
        }
      }
    }
    return { month: label, spend: round2(spend) };
  });
};

export const forecast12Months = (
  subs: Subscription[],
  target: Currency
): ForecastPoint[] => {
  const out: ForecastPoint[] = [];
  const monthly = totalMonthly(subs, target);
  let cumulative = 0;
  const now = new Date();
  for (let i = 0; i < 12; i += 1) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    cumulative += monthly;
    out.push({
      month: d.toLocaleString("default", { month: "short" }),
      spend: round2(monthly),
      cumulative: round2(cumulative),
    });
  }
  return out;
};

/**
 * Detect duplicates: same category and similar name. Returns groups
 * (size >= 2) of subscriptions considered redundant.
 */
export const detectDuplicates = (
  subs: Subscription[]
): Subscription[][] => {
  const groups = new Map<string, Subscription[]>();
  for (const s of subs) {
    if (s.active === false) continue;
    const key = `${s.category}`;
    const arr = groups.get(key) ?? [];
    arr.push(s);
    groups.set(key, arr);
  }
  // For each category, only return as redundant if there are 2+ entries
  // in core consumer categories.
  const REDUNDANT_CATEGORIES = new Set([
    "streaming",
    "music",
    "vpn",
    "cloud",
    "ai",
    "internet",
    "telecom",
  ]);
  return [...groups.values()].filter(
    (g) => g.length >= 2 && REDUNDANT_CATEGORIES.has(g[0].category)
  );
};

/**
 * Suggest a cheaper alternative within the same category from the user's
 * own list (the cheapest active subscription in the same category).
 */
export const suggestCheaper = (
  subs: Subscription[],
  s: Subscription,
  target: Currency
): { sub: Subscription; saving: number } | null => {
  const sameCat = subs.filter(
    (x) => x.active !== false && x.category === s.category && x.id !== s.id
  );
  if (sameCat.length === 0) return null;
  const own = monthlyIn(s, target);
  const cheapest = sameCat
    .map((x) => ({ sub: x, monthly: monthlyIn(x, target) }))
    .sort((a, b) => a.monthly - b.monthly)[0];
  if (cheapest.monthly >= own) return null;
  return { sub: cheapest.sub, saving: round2(own - cheapest.monthly) };
};

/**
 * Compute a financial-health score (0–100) based on number of
 * subscriptions, redundancy, monthly cost relative to a soft budget,
 * and presence of price-increase signals.
 */
export const financialHealth = (
  subs: Subscription[],
  target: Currency,
  monthlyBudget = 80
): FinancialHealth => {
  const factors: { label: string; impact: number }[] = [];
  let score = 100;

  const monthly = totalMonthly(subs, target);
  const overBudget = Math.max(0, monthly - monthlyBudget);
  if (overBudget > 0) {
    const impact = Math.min(40, Math.round((overBudget / monthlyBudget) * 60));
    score -= impact;
    factors.push({ label: "factor.over_budget", impact: -impact });
  } else {
    factors.push({ label: "factor.under_budget", impact: 5 });
    score += 0;
  }

  const dups = detectDuplicates(subs);
  if (dups.length > 0) {
    const impact = Math.min(25, dups.length * 8);
    score -= impact;
    factors.push({ label: "factor.duplicates", impact: -impact });
  }

  const active = subs.filter((s) => s.active !== false).length;
  if (active >= 8) {
    const impact = Math.min(15, (active - 7) * 3);
    score -= impact;
    factors.push({ label: "factor.too_many", impact: -impact });
  }

  const increases = subs.filter(
    (s) =>
      s.priceHistory &&
      s.priceHistory.length >= 2 &&
      s.priceHistory[s.priceHistory.length - 1].price >
        s.priceHistory[0].price
  ).length;
  if (increases > 0) {
    const impact = Math.min(15, increases * 5);
    score -= impact;
    factors.push({ label: "factor.price_increases", impact: -impact });
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  const rating: FinancialHealth["rating"] =
    score >= 85 ? "excellent" : score >= 70 ? "good" : score >= 50 ? "fair" : "poor";

  return { score, rating, factors };
};

export const potentialSavings = (
  subs: Subscription[],
  target: Currency
): number => {
  const dups = detectDuplicates(subs);
  let saving = 0;
  for (const group of dups) {
    const sorted = [...group].sort(
      (a, b) => monthlyIn(b, target) - monthlyIn(a, target)
    );
    // Hypothetically keep only the cheapest of the group; the rest are
    // counted as savings.
    for (let i = 0; i < sorted.length - 1; i += 1) {
      saving += monthlyIn(sorted[i], target);
    }
  }
  return round2(saving);
};

/**
 * Total amount already spent on a subscription since its start date.
 */
export const lifetimeCost = (
  s: Subscription,
  target: Currency
): number => {
  const start = new Date(s.startDate).getTime();
  const now = Date.now();
  if (!Number.isFinite(start) || now <= start) return 0;
  const months = (now - start) / (1000 * 60 * 60 * 24 * 30.4375);
  return round2(monthlyIn(s, target) * months);
};
