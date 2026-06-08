import { useMemo, useState } from "react";
import { ListChecks, TrendingDown } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Logo } from "@/components/ui/Logo";
import { Badge } from "@/components/ui/Badge";
import { CATEGORY_MAP } from "@/data/categories";
import { totalMonthly, totalYearly } from "@/services/analytics";
import { formatCurrency } from "@/utils/currency";
import { round2 } from "@/utils/format";

export function SimulatorPage() {
  const { subscriptions, settings, t } = useApp();
  const cur = settings.defaultCurrency;
  const locale = settings.language === "fr" ? "fr-FR" : "en-US";
  const [removed, setRemoved] = useState<string[]>([]);

  const remaining = useMemo(
    () => subscriptions.filter((s) => !removed.includes(s.id)),
    [subscriptions, removed]
  );

  const current = totalMonthly(subscriptions, cur);
  const after = totalMonthly(remaining, cur);
  const savingMonth = round2(current - after);
  const savingYear = round2(savingMonth * 12);

  const currentYearly = totalYearly(subscriptions, cur);
  const afterYearly = totalYearly(remaining, cur);
  const reductionPercent = current
    ? Math.round((savingMonth / current) * 100)
    : 0;

  if (subscriptions.length === 0) {
    return (
      <div className="space-y-5">
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t("sim.title")}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t("sim.subtitle")}
          </p>
        </header>
        <EmptyState
          icon={<ListChecks className="h-5 w-5" />}
          title={t("subs.empty")}
          description={t("subs.emptyHint")}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t("sim.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("sim.subtitle")}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card padding="md">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t("sim.current")}
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {formatCurrency(current, cur, locale)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {formatCurrency(currentYearly, cur, locale)} / yr
          </p>
        </Card>
        <Card padding="md">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t("sim.afterRemoval")}
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {formatCurrency(after, cur, locale)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {formatCurrency(afterYearly, cur, locale)} / yr
          </p>
        </Card>
        <Card
          padding="md"
          className="border-emerald-300/60 dark:border-emerald-500/30 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-500/10 dark:to-transparent"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {t("sim.savingMonth")}
            </p>
            <TrendingDown className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-emerald-700 dark:text-emerald-300">
            {formatCurrency(savingMonth, cur, locale)}
          </p>
          <p className="text-xs text-emerald-700/80 dark:text-emerald-300/80 mt-1">
            {t("sim.savingYear")}: {formatCurrency(savingYear, cur, locale)} ({reductionPercent}%)
          </p>
        </Card>
      </div>

      <Card padding="md">
        <h3 className="text-sm font-semibold mb-3">{t("subs.title")}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {subscriptions.map((s) => {
            const isRemoved = removed.includes(s.id);
            const cat = CATEGORY_MAP[s.category];
            return (
              <button
                key={s.id}
                type="button"
                onClick={() =>
                  setRemoved((prev) =>
                    prev.includes(s.id)
                      ? prev.filter((x) => x !== s.id)
                      : [...prev, s.id]
                  )
                }
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                  isRemoved
                    ? "border-red-300/60 bg-red-50/60 dark:border-red-500/30 dark:bg-red-500/10 opacity-70"
                    : "border-slate-200 bg-white hover:border-brand-300 hover:shadow-sm dark:border-white/10 dark:bg-white/5 dark:hover:border-brand-500/40"
                }`}
              >
                <Logo svg={s.logo} name={s.name} size={36} className="rounded-lg overflow-hidden" />
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-sm font-medium ${
                      isRemoved ? "line-through text-red-700 dark:text-red-300" : ""
                    }`}
                  >
                    {s.name}
                  </p>
                  <Badge color={cat?.color}>{t(cat?.labelKey ?? "category.other")}</Badge>
                </div>
                <span className="text-sm font-semibold whitespace-nowrap">
                  {formatCurrency(s.price, s.currency, locale)}
                </span>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
