import { useMemo, useState } from "react";
import { Search, Plus } from "lucide-react";
import { CATALOG } from "@/data/catalog";
import { CATEGORIES, CATEGORY_MAP } from "@/data/categories";
import type { CatalogService, Subscription } from "@/types";
import { Logo } from "@/components/ui/Logo";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useApp } from "@/context/AppContext";
import { uid } from "@/utils/format";
import { addMonths, today } from "@/utils/dates";
import { monthsPerCycle } from "@/utils/frequency";
import { formatCurrency } from "@/utils/currency";

interface ServiceCatalogProps {
  onPick?: (service: CatalogService) => void;
  onAdd?: (s: Subscription) => void;
}

export const fromCatalog = (s: CatalogService): Subscription => ({
  id: uid(),
  name: s.name,
  price: s.estimatedPrice,
  currency: s.currency,
  frequency: s.frequency,
  category: s.category,
  startDate: today(),
  renewalDate: addMonths(today(), monthsPerCycle(s.frequency)),
  logo: s.logo,
  description: s.description,
  active: true,
});

export function ServiceCatalog({ onPick, onAdd }: ServiceCatalogProps) {
  const { t, settings } = useApp();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG.filter((s) => {
      if (cat !== "all" && s.category !== cat) return false;
      if (q && !s.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, cat]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            id="catalog-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("subs.search")}
            className="pl-9"
          />
        </div>
        <select
          className="input sm:max-w-[220px]"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
        >
          <option value="all">{t("subs.allCategories")}</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {t(c.labelKey)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((s) => {
          const c = CATEGORY_MAP[s.category];
          return (
            <Card key={s.id} hover padding="sm" className="flex items-center gap-3">
              <Logo svg={s.logo} name={s.name} size={44} className="rounded-xl overflow-hidden flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{s.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {formatCurrency(s.estimatedPrice, s.currency, settings.language === "fr" ? "fr-FR" : "en-US")} ·{" "}
                  {t(`frequency.${s.frequency}`)}
                </p>
                <div className="mt-1.5">
                  <Badge color={c?.color}>{t(c?.labelKey ?? "category.other")}</Badge>
                </div>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  onPick?.(s);
                  if (onAdd) onAdd(fromCatalog(s));
                }}
                aria-label={t("common.add")}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <p className="col-span-full text-center text-sm text-slate-500 dark:text-slate-400 py-10">
            {t("subs.results", { count: 0 })}
          </p>
        )}
      </div>
    </div>
  );
}
