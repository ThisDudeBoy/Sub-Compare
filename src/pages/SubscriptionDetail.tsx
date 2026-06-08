import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Pencil,
  PiggyBank,
  Tag as TagIcon,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/Card";
import { Logo } from "@/components/ui/Logo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { CATEGORY_MAP } from "@/data/categories";
import { lifetimeCost } from "@/services/analytics";
import { formatCurrency } from "@/utils/currency";
import { toMonthly, toYearly } from "@/utils/frequency";
import { formatDate } from "@/utils/dates";
import { useToast } from "@/components/ui/Toast";

export function SubscriptionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { subscriptions, settings, t, removeSubscription } = useApp();
  const toast = useToast();

  const sub = useMemo(
    () => subscriptions.find((s) => s.id === id),
    [subscriptions, id]
  );

  if (!sub) {
    return (
      <Card padding="md">
        <EmptyState
          title={t("subs.empty")}
          description={t("subs.emptyHint")}
          action={
            <Button onClick={() => navigate("/subscriptions")}>
              <ArrowLeft className="h-4 w-4" />
              {t("nav.subscriptions")}
            </Button>
          }
        />
      </Card>
    );
  }

  const cur = settings.defaultCurrency;
  const locale = settings.language === "fr" ? "fr-FR" : "en-US";
  const monthly = toMonthly(sub.price, sub.frequency);
  const yearly = toYearly(sub.price, sub.frequency);
  const lifetime = lifetimeCost(sub, cur);
  const cat = CATEGORY_MAP[sub.category];

  return (
    <div className="space-y-5">
      <Button
        variant="ghost"
        size="sm"
        leftIcon={<ArrowLeft className="h-4 w-4" />}
        onClick={() => navigate("/subscriptions")}
      >
        {t("nav.subscriptions")}
      </Button>

      <Card padding="lg">
        <div className="flex items-start gap-5">
          <Logo svg={sub.logo} name={sub.name} size={72} className="rounded-2xl overflow-hidden flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold tracking-tight">{sub.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge color={cat?.color}>{t(cat?.labelKey ?? "category.other")}</Badge>
              <Badge>{t(`frequency.${sub.frequency}`)}</Badge>
              {sub.trial && <Badge color="#f59e0b">{t("subs.trialBadge")}</Badge>}
              {sub.tags?.map((tag) => (
                <Badge key={tag}>#{tag}</Badge>
              ))}
            </div>
            {sub.description && (
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                {sub.description}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate(`/subscriptions?edit=${sub.id}`)}
            >
              <Pencil className="h-3.5 w-3.5" />
              {t("common.edit")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-red-500"
              onClick={() => {
                if (window.confirm(t("subs.confirmDelete"))) {
                  removeSubscription(sub.id);
                  toast.success(t("toast.deleted"));
                  navigate("/subscriptions");
                }
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t("common.delete")}
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="md">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <TrendingUp className="h-3.5 w-3.5" /> {t("dashboard.monthly")}
          </div>
          <p className="mt-2 text-xl font-semibold">
            {formatCurrency(monthly, sub.currency, locale)}
          </p>
        </Card>
        <Card padding="md">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Calendar className="h-3.5 w-3.5" /> {t("dashboard.yearly")}
          </div>
          <p className="mt-2 text-xl font-semibold">
            {formatCurrency(yearly, sub.currency, locale)}
          </p>
        </Card>
        <Card padding="md">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <PiggyBank className="h-3.5 w-3.5" /> {t("subs.lifetime")}
          </div>
          <p className="mt-2 text-xl font-semibold">
            {formatCurrency(lifetime, cur, locale)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            since {formatDate(sub.startDate, settings.dateFormat)}
          </p>
        </Card>
        <Card padding="md">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <TagIcon className="h-3.5 w-3.5" /> {t("subs.fields.renewalDate")}
          </div>
          <p className="mt-2 text-xl font-semibold">
            {formatDate(sub.renewalDate, settings.dateFormat)}
          </p>
          {sub.trial && sub.trialEndDate && (
            <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
              {t("subs.fields.trialEndDate")}:{" "}
              {formatDate(sub.trialEndDate, settings.dateFormat)}
            </p>
          )}
        </Card>
      </div>

      {sub.priceHistory && sub.priceHistory.length > 0 && (
        <Card padding="md">
          <h3 className="text-sm font-semibold mb-3">{t("subs.detail.history")}</h3>
          <ul className="divide-y divide-slate-100 dark:divide-white/5 text-sm">
            {sub.priceHistory.map((p, idx) => (
              <li key={idx} className="flex items-center justify-between py-2">
                <span className="text-slate-500 dark:text-slate-400">
                  {formatDate(p.date, settings.dateFormat)}
                </span>
                <span className="font-semibold">
                  {formatCurrency(p.price, p.currency, locale)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {sub.notes && (
        <Card padding="md">
          <h3 className="text-sm font-semibold mb-2">{t("subs.fields.notes")}</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">
            {sub.notes}
          </p>
        </Card>
      )}
    </div>
  );
}
