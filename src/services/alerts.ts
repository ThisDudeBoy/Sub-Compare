import type { Alert, Settings, Subscription } from "@/types";
import { daysBetween, today } from "@/utils/dates";
import { detectDuplicates, totalMonthly } from "./analytics";

export const buildAlerts = (
  subs: Subscription[],
  settings: Settings,
  t: (key: string, vars?: Record<string, string | number>) => string
): Alert[] => {
  const alerts: Alert[] = [];
  const now = today();

  for (const s of subs) {
    if (s.active === false) continue;

    if (s.renewalDate) {
      const days = daysBetween(now, s.renewalDate);
      if (days >= 0 && days <= settings.renewalAlertDays) {
        alerts.push({
          id: `renewal_${s.id}`,
          type: "renewal_soon",
          subscriptionId: s.id,
          subscriptionName: s.name,
          message:
            days === 0
              ? t("alert.renewal_today", { name: s.name })
              : t("alert.renewal_soon", { name: s.name, days }),
          severity: days <= 2 ? "critical" : "warning",
          date: s.renewalDate,
          meta: { days },
        });
      }
    }

    if (s.trial && s.trialEndDate) {
      const days = daysBetween(now, s.trialEndDate);
      if (days >= 0 && days <= 5) {
        alerts.push({
          id: `trial_${s.id}`,
          type: "trial_ending",
          subscriptionId: s.id,
          subscriptionName: s.name,
          message:
            days === 0
              ? t("alert.trial_ending_today", { name: s.name })
              : t("alert.trial_ending", { name: s.name, days }),
          severity: days <= 1 ? "critical" : "warning",
          date: s.trialEndDate,
          meta: { days },
        });
      }
    }

    if (s.startDate) {
      const monthsSinceStart = Math.floor(
        daysBetween(s.startDate, now) / 30
      );
      if (
        monthsSinceStart >= settings.forgottenThresholdMonths &&
        s.frequency === "yearly"
      ) {
        alerts.push({
          id: `forgotten_${s.id}`,
          type: "forgotten",
          subscriptionId: s.id,
          subscriptionName: s.name,
          message: t("alert.forgotten", { name: s.name }),
          severity: "info",
        });
      }
    }

    if (s.priceHistory && s.priceHistory.length >= 2) {
      const first = s.priceHistory[0].price;
      const last = s.priceHistory[s.priceHistory.length - 1].price;
      if (last > first) {
        const pct = Math.round(((last - first) / first) * 100);
        alerts.push({
          id: `price_${s.id}`,
          type: "price_increase",
          subscriptionId: s.id,
          subscriptionName: s.name,
          message: t("alert.price_increase", { name: s.name, percent: pct }),
          severity: pct >= 20 ? "critical" : "warning",
          meta: { percent: pct },
        });
      }
    }
  }

  for (const group of detectDuplicates(subs)) {
    const names = group.map((s) => s.name).join(", ");
    alerts.push({
      id: `duplicate_${group[0].category}_${group.map((g) => g.id).join("_").slice(0, 24)}`,
      type: "duplicate",
      subscriptionId: group[0].id,
      subscriptionName: names,
      message: t("alert.duplicate", { names, category: group[0].category }),
      severity: "warning",
    });
  }

  if (settings.monthlyBudget && settings.monthlyBudget > 0) {
    const monthly = totalMonthly(subs, settings.defaultCurrency);
    if (monthly > settings.monthlyBudget) {
      const over = Math.round(monthly - settings.monthlyBudget);
      alerts.push({
        id: "over_budget",
        type: "over_budget",
        subscriptionId: "",
        subscriptionName: "",
        message: t("alert.over_budget", { amount: over }),
        severity: "warning",
      });
    }
  }

  // Highest severity first.
  const severityOrder = { critical: 0, warning: 1, info: 2 } as const;
  return alerts.sort(
    (a, b) => severityOrder[a.severity] - severityOrder[b.severity]
  );
};
