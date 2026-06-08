import { useApp } from "@/context/AppContext";
import { financialHealth } from "@/services/analytics";
import { Card } from "@/components/ui/Card";
import { Heart } from "lucide-react";

export function HealthScore() {
  const { subscriptions, settings, t } = useApp();
  const health = financialHealth(subscriptions, settings.defaultCurrency);

  const ringColor =
    health.rating === "excellent"
      ? "#10b981"
      : health.rating === "good"
      ? "#22c55e"
      : health.rating === "fair"
      ? "#f59e0b"
      : "#ef4444";

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (health.score / 100) * circumference;

  return (
    <Card padding="md" className="h-full">
      <div className="flex items-center gap-2 mb-3">
        <span
          className="flex h-7 w-7 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${ringColor}1A`, color: ringColor }}
        >
          <Heart className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          {t("dashboard.health")}
        </h3>
      </div>
      <div className="flex items-center gap-5">
        <div className="relative h-28 w-28 flex-shrink-0">
          <svg className="-rotate-90" viewBox="0 0 120 120" width="112" height="112">
            <circle
              cx="60"
              cy="60"
              r={radius}
              stroke="currentColor"
              className="text-slate-200 dark:text-white/10"
              strokeWidth="10"
              fill="none"
            />
            <circle
              cx="60"
              cy="60"
              r={radius}
              stroke={ringColor}
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{ transition: "stroke-dashoffset 600ms ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold" style={{ color: ringColor }}>
              {health.score}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              / 100
            </span>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p
            className="text-sm font-semibold"
            style={{ color: ringColor }}
          >
            {t(`rating.${health.rating}`)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {t("dashboard.healthHint")}
          </p>
          <ul className="mt-3 space-y-1">
            {health.factors.slice(0, 3).map((f) => (
              <li
                key={f.label}
                className="flex items-center justify-between text-xs"
              >
                <span className="text-slate-600 dark:text-slate-400">
                  {t(f.label)}
                </span>
                <span
                  className={
                    f.impact >= 0
                      ? "text-emerald-600 dark:text-emerald-400 font-medium"
                      : "text-red-500 font-medium"
                  }
                >
                  {f.impact > 0 ? "+" : ""}
                  {f.impact}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
