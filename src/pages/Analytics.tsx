import { AlertTriangle, Lightbulb, TrendingUp } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/Card";
import { CategoryPieChart } from "@/components/charts/CategoryPieChart";
import { MonthlyBarChart } from "@/components/charts/MonthlyBarChart";
import { ForecastLineChart } from "@/components/charts/ForecastLineChart";
import { TopExpensesChart } from "@/components/charts/TopExpensesChart";
import { Logo } from "@/components/ui/Logo";
import { Badge } from "@/components/ui/Badge";
import { CATEGORY_MAP } from "@/data/categories";
import {
  categoryStats,
  detectDuplicates,
  forecast12Months,
  monthlyBreakdown,
  suggestCheaper,
  topExpenses,
} from "@/services/analytics";
import { formatCurrency } from "@/utils/currency";

export function AnalyticsPage() {
  const { subscriptions, settings, t } = useApp();
  const cur = settings.defaultCurrency;
  const locale = settings.language === "fr" ? "fr-FR" : "en-US";

  const stats = categoryStats(subscriptions, cur, t);
  const monthly = monthlyBreakdown(subscriptions, cur);
  const top = topExpenses(subscriptions, cur, 8);
  const forecast = forecast12Months(subscriptions, cur);
  const duplicates = detectDuplicates(subscriptions);

  const suggestions = subscriptions
    .map((s) => ({ s, suggestion: suggestCheaper(subscriptions, s, cur) }))
    .filter((x) => x.suggestion !== null) as {
    s: (typeof subscriptions)[number];
    suggestion: { sub: (typeof subscriptions)[number]; saving: number };
  }[];

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t("analytics.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("analytics.subtitle")}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card padding="md">
          <h3 className="text-sm font-semibold mb-3">{t("analytics.byCategory")}</h3>
          <CategoryPieChart data={stats} currency={cur} locale={locale} />
        </Card>
        <Card padding="md">
          <h3 className="text-sm font-semibold mb-3">{t("analytics.monthly")}</h3>
          <MonthlyBarChart data={monthly} currency={cur} locale={locale} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card padding="md" className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">{t("analytics.forecast")}</h3>
            <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <TrendingUp className="h-3.5 w-3.5" /> 12m
            </span>
          </div>
          <ForecastLineChart data={forecast} currency={cur} locale={locale} />
        </Card>
        <Card padding="md">
          <h3 className="text-sm font-semibold mb-3">{t("analytics.top")}</h3>
          <TopExpensesChart data={top} currency={cur} locale={locale} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card padding="md">
          <div className="flex items-center gap-2 mb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <h3 className="text-sm font-semibold">{t("analytics.duplicates")}</h3>
          </div>
          {duplicates.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t("analytics.duplicatesEmpty")}
            </p>
          ) : (
            <ul className="space-y-3">
              {duplicates.map((group, idx) => {
                const cat = CATEGORY_MAP[group[0].category];
                return (
                  <li
                    key={idx}
                    className="rounded-xl border border-amber-200/60 dark:border-amber-500/20 bg-amber-50/40 dark:bg-amber-500/5 p-3"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Badge color={cat?.color}>{t(cat?.labelKey ?? "category.other")}</Badge>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {group.length} subscriptions
                      </span>
                    </div>
                    <div className="flex items-center flex-wrap gap-2">
                      {group.map((g) => (
                        <span
                          key={g.id}
                          className="inline-flex items-center gap-1.5 text-xs rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 px-2 py-1"
                        >
                          <Logo svg={g.logo} name={g.name} size={16} className="rounded overflow-hidden" />
                          {g.name}
                        </span>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card padding="md">
          <div className="flex items-center gap-2 mb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              <Lightbulb className="h-4 w-4" />
            </span>
            <h3 className="text-sm font-semibold">{t("analytics.suggestions")}</h3>
          </div>
          {suggestions.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t("analytics.suggestionsEmpty")}
            </p>
          ) : (
            <ul className="space-y-2">
              {suggestions.slice(0, 6).map(({ s, suggestion }) => (
                <li
                  key={s.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-white/10 p-2.5"
                >
                  <Logo svg={s.logo} name={s.name} size={32} className="rounded-md overflow-hidden" />
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="truncate">
                      <span className="font-medium">{s.name}</span> →{" "}
                      <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                        {suggestion.sub.name}
                      </span>
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      -{formatCurrency(suggestion.saving, cur, locale)} / mo
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
