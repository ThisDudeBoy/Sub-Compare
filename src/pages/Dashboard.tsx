import {
  Wallet,
  TrendingUp,
  Calendar,
  Tag,
  PiggyBank,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card } from "@/components/ui/Card";
import { HealthScore } from "@/components/dashboard/HealthScore";
import { UpcomingRenewals } from "@/components/dashboard/UpcomingRenewals";
import { CategoryPieChart } from "@/components/charts/CategoryPieChart";
import { TopExpensesChart } from "@/components/charts/TopExpensesChart";
import {
  categoryStats,
  potentialSavings,
  topExpenses,
  totalMonthly,
  totalYearly,
} from "@/services/analytics";
import { formatCurrency } from "@/utils/currency";

export function DashboardPage() {
  const { subscriptions, settings, t } = useApp();
  const locale = settings.language === "fr" ? "fr-FR" : "en-US";
  const cur = settings.defaultCurrency;

  const stats = categoryStats(subscriptions, cur, t);
  const top = topExpenses(subscriptions, cur, 5);
  const monthly = totalMonthly(subscriptions, cur);
  const yearly = totalYearly(subscriptions, cur);
  const savings = potentialSavings(subscriptions, cur);
  const topCat = stats[0];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t("dashboard.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("dashboard.subtitle")}
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label={t("dashboard.total")}
          value={subscriptions.filter((s) => s.active !== false).length}
          icon={<Wallet className="h-4 w-4" />}
          accent="#6366f1"
        />
        <StatCard
          label={t("dashboard.monthly")}
          value={formatCurrency(monthly, cur, locale)}
          icon={<TrendingUp className="h-4 w-4" />}
          accent="#22c55e"
        />
        <StatCard
          label={t("dashboard.yearly")}
          value={formatCurrency(yearly, cur, locale)}
          icon={<Calendar className="h-4 w-4" />}
          accent="#8b5cf6"
        />
        <StatCard
          label={t("dashboard.topCategory")}
          value={topCat ? topCat.label : "—"}
          hint={topCat ? formatCurrency(topCat.monthly, cur, locale) + " / mo" : undefined}
          icon={<Tag className="h-4 w-4" />}
          accent={topCat?.color ?? "#f97316"}
        />
        <StatCard
          label={t("dashboard.savings")}
          value={formatCurrency(savings, cur, locale)}
          hint={savings > 0 ? `${formatCurrency(savings * 12, cur, locale)} / yr` : undefined}
          icon={<PiggyBank className="h-4 w-4" />}
          accent="#10b981"
        />
      </div>

      {settings.monthlyBudget && settings.monthlyBudget > 0 ? (
        <BudgetCard monthly={monthly} budget={settings.monthlyBudget} currency={cur} locale={locale} />
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <HealthScore />
        </div>
        <UpcomingRenewals />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card padding="md" className="lg:col-span-2">
          <h3 className="text-sm font-semibold mb-3">
            {t("analytics.byCategory")}
          </h3>
          <CategoryPieChart data={stats} currency={cur} locale={locale} />
        </Card>
        <Card padding="md">
          <h3 className="text-sm font-semibold mb-3">{t("analytics.top")}</h3>
          <TopExpensesChart data={top} currency={cur} locale={locale} />
        </Card>
      </div>
    </div>
  );
}

function BudgetCard({
  monthly,
  budget,
  currency,
  locale,
}: {
  monthly: number;
  budget: number;
  currency: import("@/types").Currency;
  locale: string;
}) {
  const { t } = useApp();
  const pct = Math.min(100, Math.round((monthly / budget) * 100));
  const over = monthly > budget;
  return (
    <Card padding="md">
      <div className="flex items-center justify-between gap-3 mb-2">
        <h3 className="text-sm font-semibold">{t("dashboard.budget")}</h3>
        <span
          className={`text-xs font-medium ${
            over
              ? "text-red-600 dark:text-red-300"
              : "text-slate-500 dark:text-slate-400"
          }`}
        >
          {over
            ? t("dashboard.budgetOver", {
                amount: formatCurrency(monthly - budget, currency, locale),
              })
            : t("dashboard.budgetUsed", {
                used: formatCurrency(monthly, currency, locale),
                total: formatCurrency(budget, currency, locale),
              })}
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            over
              ? "bg-gradient-to-r from-red-500 to-rose-500"
              : "bg-gradient-to-r from-brand-500 to-violet-500"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </Card>
  );
}
