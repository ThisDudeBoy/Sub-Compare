import {
  AlertCircle,
  AlertTriangle,
  BellOff,
  Clock,
  Copy,
  Info,
  TimerReset,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { Alert } from "@/types";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { buildAlerts } from "@/services/alerts";

const ICONS: Record<Alert["type"], typeof Clock> = {
  renewal_soon: Clock,
  forgotten: Info,
  price_increase: TrendingUp,
  duplicate: Copy,
  trial_ending: TimerReset,
  over_budget: Wallet,
};

const SEVERITY_STYLES: Record<Alert["severity"], string> = {
  critical:
    "border-red-300/60 bg-red-50/60 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300",
  warning:
    "border-amber-300/60 bg-amber-50/60 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
  info:
    "border-blue-300/60 bg-blue-50/60 text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300",
};

const SEVERITY_ICON: Record<Alert["severity"], typeof AlertCircle> = {
  critical: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

export function AlertsPage() {
  const { subscriptions, settings, t } = useApp();
  const alerts = buildAlerts(subscriptions, settings, t);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t("alerts.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("alerts.subtitle")}
        </p>
      </header>

      {alerts.length === 0 ? (
        <Card padding="md">
          <EmptyState icon={<BellOff className="h-5 w-5" />} title={t("alerts.empty")} />
        </Card>
      ) : (
        <ul className="space-y-2.5">
          {alerts.map((a) => {
            const TypeIcon = ICONS[a.type];
            const SevIcon = SEVERITY_ICON[a.severity];
            return (
              <li
                key={a.id}
                className={`flex items-start gap-3 rounded-2xl border p-4 ${SEVERITY_STYLES[a.severity]}`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/60 dark:bg-white/10">
                  <TypeIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider opacity-80">
                    <SevIcon className="h-3 w-3" />
                    <span>{a.severity}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium leading-snug">
                    {a.message}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
