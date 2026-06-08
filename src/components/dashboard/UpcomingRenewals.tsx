import { CalendarClock } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/Card";
import { Logo } from "@/components/ui/Logo";
import { EmptyState } from "@/components/ui/EmptyState";
import { daysBetween, formatDate, today } from "@/utils/dates";
import { CATEGORY_MAP } from "@/data/categories";
import { Badge } from "@/components/ui/Badge";

export function UpcomingRenewals() {
  const { subscriptions, settings, t } = useApp();
  const now = today();

  const upcoming = subscriptions
    .filter((s) => s.active !== false && s.renewalDate)
    .map((s) => ({ s, days: daysBetween(now, s.renewalDate) }))
    .filter(({ days }) => days >= 0 && days <= 30)
    .sort((a, b) => a.days - b.days)
    .slice(0, 5);

  return (
    <Card padding="md" className="h-full">
      <div className="flex items-center gap-2 mb-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
          <CalendarClock className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          {t("dashboard.upcoming")}
        </h3>
      </div>
      {upcoming.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="h-5 w-5" />}
          title={t("dashboard.noUpcoming")}
        />
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-white/5">
          {upcoming.map(({ s, days }) => {
            const cat = CATEGORY_MAP[s.category];
            return (
              <li
                key={s.id}
                className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <Logo svg={s.logo} name={s.name} size={36} className="rounded-lg overflow-hidden" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{s.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatDate(s.renewalDate, settings.dateFormat)}
                  </p>
                </div>
                <Badge color={cat?.color}>
                  {days === 0 ? t("common.today") : t("common.daysShort", { days })}
                </Badge>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
