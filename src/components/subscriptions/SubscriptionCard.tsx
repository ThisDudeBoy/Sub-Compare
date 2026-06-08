import { Pencil, Copy, Trash2, Pin, PinOff, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import type { Subscription } from "@/types";
import { Card } from "@/components/ui/Card";
import { Logo } from "@/components/ui/Logo";
import { Badge } from "@/components/ui/Badge";
import { useApp } from "@/context/AppContext";
import { CATEGORY_MAP } from "@/data/categories";
import { formatCurrency } from "@/utils/currency";
import { toMonthly, toYearly } from "@/utils/frequency";
import { formatDate } from "@/utils/dates";

interface SubscriptionCardProps {
  sub: Subscription;
  onEdit: (s: Subscription) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onTogglePin?: (s: Subscription) => void;
}

export function SubscriptionCard({
  sub,
  onEdit,
  onDuplicate,
  onDelete,
  onTogglePin,
}: SubscriptionCardProps) {
  const { t, settings } = useApp();
  const cat = CATEGORY_MAP[sub.category];
  const monthly = toMonthly(sub.price, sub.frequency);
  const yearly = toYearly(sub.price, sub.frequency);

  return (
    <Card hover padding="md" className="flex flex-col gap-4 relative">
      {sub.pinned && (
        <span className="absolute top-3 right-3 text-amber-500" title="Pinned">
          <Pin className="h-3.5 w-3.5 fill-current" />
        </span>
      )}
      <div className="flex items-start gap-3">
        <Logo svg={sub.logo} name={sub.name} size={48} className="rounded-xl overflow-hidden flex-shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
              {sub.name}
            </h3>
          </div>
          <div className="mt-1 flex items-center gap-1.5 flex-wrap">
            <Badge color={cat?.color}>{t(cat?.labelKey ?? "category.other")}</Badge>
            <Badge>{t(`frequency.${sub.frequency}`)}</Badge>
            {sub.trial && <Badge color="#f59e0b">{t("subs.trialBadge")}</Badge>}
            {sub.tags?.slice(0, 2).map((tag) => (
              <Badge key={tag}>#{tag}</Badge>
            ))}
          </div>
          {sub.description && (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
              {sub.description}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 dark:bg-white/5 p-3">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("dashboard.monthly")}
          </p>
          <p className="text-base font-semibold">
            {formatCurrency(monthly, sub.currency, settings.language === "fr" ? "fr-FR" : "en-US")}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("dashboard.yearly")}
          </p>
          <p className="text-base font-semibold">
            {formatCurrency(yearly, sub.currency, settings.language === "fr" ? "fr-FR" : "en-US")}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>{t("subs.fields.renewalDate")}: {formatDate(sub.renewalDate, settings.dateFormat)}</span>
        <Link
          to={`/subscriptions/${sub.id}`}
          className="inline-flex items-center gap-1 text-brand-600 dark:text-brand-300 hover:underline"
        >
          <ExternalLink className="h-3 w-3" />
          Detail
        </Link>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          className="btn-secondary !px-3 !py-2 text-xs flex-1"
          onClick={() => onEdit(sub)}
        >
          <Pencil className="h-3.5 w-3.5" />
          {t("common.edit")}
        </button>
        {onTogglePin && (
          <button
            type="button"
            className="btn-ghost !px-3 !py-2 text-xs"
            onClick={() => onTogglePin(sub)}
            aria-label={sub.pinned ? t("subs.unpin") : t("subs.pin")}
            title={sub.pinned ? t("subs.unpin") : t("subs.pin")}
          >
            {sub.pinned ? (
              <PinOff className="h-3.5 w-3.5" />
            ) : (
              <Pin className="h-3.5 w-3.5" />
            )}
          </button>
        )}
        <button
          type="button"
          className="btn-ghost !px-3 !py-2 text-xs"
          onClick={() => onDuplicate(sub.id)}
          aria-label={t("common.duplicate")}
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className="btn-ghost !px-3 !py-2 text-xs text-red-500 hover:!bg-red-50 dark:hover:!bg-red-500/10"
          onClick={() => onDelete(sub.id)}
          aria-label={t("common.delete")}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </Card>
  );
}
