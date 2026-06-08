import { useMemo, useState } from "react";
import { GitCompareArrows, Trash2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Logo } from "@/components/ui/Logo";
import { EmptyState } from "@/components/ui/EmptyState";
import { CATALOG } from "@/data/catalog";
import { CATEGORY_MAP } from "@/data/categories";
import type { CatalogService } from "@/types";
import { convert, formatCurrency } from "@/utils/currency";
import { toMonthly, toYearly } from "@/utils/frequency";
import { round2 } from "@/utils/format";

interface CompareItem {
  id: string;
  name: string;
  category: string;
  logo: string;
  monthly: number;
  yearly: number;
  source: "catalog" | "user";
}

export function ComparePage() {
  const { subscriptions, settings, t } = useApp();
  const cur = settings.defaultCurrency;
  const locale = settings.language === "fr" ? "fr-FR" : "en-US";

  const [selectedCatalog, setSelectedCatalog] = useState<string[]>([
    "netflix",
    "disney-plus",
    "prime-video",
  ]);
  const [selectedUser, setSelectedUser] = useState<string[]>([]);

  const items: CompareItem[] = useMemo(() => {
    const fromCatalog = selectedCatalog
      .map((id) => CATALOG.find((c) => c.id === id))
      .filter((c): c is CatalogService => Boolean(c))
      .map((c) => ({
        id: `cat:${c.id}`,
        name: c.name,
        category: c.category,
        logo: c.logo,
        monthly: round2(convert(toMonthly(c.estimatedPrice, c.frequency), c.currency, cur)),
        yearly: round2(convert(toYearly(c.estimatedPrice, c.frequency), c.currency, cur)),
        source: "catalog" as const,
      }));
    const fromUser = selectedUser
      .map((id) => subscriptions.find((s) => s.id === id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s))
      .map((s) => ({
        id: `usr:${s.id}`,
        name: s.name,
        category: s.category,
        logo: s.logo ?? "",
        monthly: round2(convert(toMonthly(s.price, s.frequency), s.currency, cur)),
        yearly: round2(convert(toYearly(s.price, s.frequency), s.currency, cur)),
        source: "user" as const,
      }));
    return [...fromCatalog, ...fromUser];
  }, [selectedCatalog, selectedUser, subscriptions, cur]);

  const cheapest = items.reduce(
    (min, x) => (x.monthly < min ? x.monthly : min),
    items.length > 0 ? items[0].monthly : 0
  );
  const mostExpensive = items.reduce(
    (max, x) => (x.monthly > max ? x.monthly : max),
    0
  );

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t("compare.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("compare.subtitle")}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card padding="md" className="lg:col-span-1">
          <h3 className="text-sm font-semibold mb-3">{t("catalog.title")}</h3>
          <div className="grid grid-cols-1 gap-1.5 max-h-[420px] overflow-auto scrollbar-thin pr-1">
            {CATALOG.map((s) => {
              const checked = selectedCatalog.includes(s.id);
              return (
                <label
                  key={s.id}
                  className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs cursor-pointer transition-colors ${
                    checked
                      ? "bg-brand-50 dark:bg-brand-500/10"
                      : "hover:bg-slate-50 dark:hover:bg-white/5"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="accent-brand-600"
                    checked={checked}
                    onChange={() =>
                      setSelectedCatalog((cur2) =>
                        cur2.includes(s.id)
                          ? cur2.filter((x) => x !== s.id)
                          : [...cur2, s.id]
                      )
                    }
                  />
                  <Logo svg={s.logo} name={s.name} size={22} className="rounded overflow-hidden" />
                  <span className="truncate">{s.name}</span>
                </label>
              );
            })}
          </div>
          {subscriptions.length > 0 && (
            <>
              <div className="mt-4 mb-2 h-px bg-slate-200 dark:bg-white/10" />
              <h3 className="text-sm font-semibold mb-2">{t("subs.title")}</h3>
              <div className="grid grid-cols-1 gap-1.5 max-h-[200px] overflow-auto scrollbar-thin pr-1">
                {subscriptions.map((s) => {
                  const checked = selectedUser.includes(s.id);
                  return (
                    <label
                      key={s.id}
                      className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs cursor-pointer transition-colors ${
                        checked
                          ? "bg-brand-50 dark:bg-brand-500/10"
                          : "hover:bg-slate-50 dark:hover:bg-white/5"
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="accent-brand-600"
                        checked={checked}
                        onChange={() =>
                          setSelectedUser((cur2) =>
                            cur2.includes(s.id)
                              ? cur2.filter((x) => x !== s.id)
                              : [...cur2, s.id]
                          )
                        }
                      />
                      <span className="truncate">{s.name}</span>
                    </label>
                  );
                })}
              </div>
            </>
          )}
        </Card>

        <Card padding="md" className="lg:col-span-2">
          {items.length < 2 ? (
            <EmptyState
              icon={<GitCompareArrows className="h-5 w-5" />}
              title={t("compare.empty")}
            />
          ) : (
            <div className="overflow-auto -mx-2">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/70 dark:border-white/10">
                    <th className="py-2 px-2 font-medium">Service</th>
                    <th className="py-2 px-2 font-medium">{t("dashboard.monthly")}</th>
                    <th className="py-2 px-2 font-medium">{t("dashboard.yearly")}</th>
                    <th className="py-2 px-2 font-medium">{t("compare.diff")}</th>
                    <th className="py-2 px-2 font-medium">{t("compare.percent")}</th>
                    <th className="py-2 px-2 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {items
                    .slice()
                    .sort((a, b) => a.monthly - b.monthly)
                    .map((it) => {
                      const isCheapest = it.monthly === cheapest;
                      const diff = round2(it.monthly - cheapest);
                      const pct = mostExpensive
                        ? Math.round(((mostExpensive - it.monthly) / mostExpensive) * 100)
                        : 0;
                      const cat = CATEGORY_MAP[it.category as keyof typeof CATEGORY_MAP];
                      return (
                        <tr
                          key={it.id}
                          className="border-b border-slate-100 dark:border-white/5 transition-colors hover:bg-slate-50/60 dark:hover:bg-white/[0.03]"
                        >
                          <td className="py-2 px-2">
                            <div className="flex items-center gap-2">
                              <Logo svg={it.logo} name={it.name} size={28} className="rounded-md overflow-hidden" />
                              <div>
                                <p className="font-medium leading-tight">{it.name}</p>
                                <Badge color={cat?.color}>{t(cat?.labelKey ?? "category.other")}</Badge>
                              </div>
                            </div>
                          </td>
                          <td className="py-2 px-2 font-semibold whitespace-nowrap">
                            {formatCurrency(it.monthly, cur, locale)}
                          </td>
                          <td className="py-2 px-2 whitespace-nowrap">
                            {formatCurrency(it.yearly, cur, locale)}
                          </td>
                          <td className="py-2 px-2 whitespace-nowrap">
                            {diff === 0 ? (
                              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                —
                              </span>
                            ) : (
                              <span className="text-slate-500">
                                +{formatCurrency(diff, cur, locale)}
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-2 whitespace-nowrap">
                            {pct > 0 ? (
                              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                -{pct}%
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="py-2 px-2 whitespace-nowrap text-right">
                            {isCheapest && (
                              <Badge color="#10b981">{t("compare.cheapest")}</Badge>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
              <div className="mt-4 flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  onClick={() => {
                    setSelectedCatalog([]);
                    setSelectedUser([]);
                  }}
                >
                  {t("common.reset")}
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
