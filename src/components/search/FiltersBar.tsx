import { Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { useApp } from "@/context/AppContext";
import { CATEGORIES } from "@/data/categories";
import { CURRENCIES } from "@/utils/currency";
import { FREQUENCY_OPTIONS } from "@/utils/frequency";

export interface SubFilters {
  query: string;
  category: string;
  frequency: string;
  currency: string;
  maxPrice: number;
}

interface FiltersBarProps {
  value: SubFilters;
  onChange: (next: SubFilters) => void;
  count?: number;
}

export const defaultFilters: SubFilters = {
  query: "",
  category: "all",
  frequency: "all",
  currency: "all",
  maxPrice: 0,
};

export function FiltersBar({ value, onChange, count }: FiltersBarProps) {
  const { t } = useApp();
  const update = <K extends keyof SubFilters>(k: K, v: SubFilters[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="card p-4 space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          id="filter-q"
          placeholder={t("subs.search")}
          value={value.query}
          onChange={(e) => update("query", e.target.value)}
          className="pl-9"
        />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <select
          className="input"
          value={value.category}
          onChange={(e) => update("category", e.target.value)}
        >
          <option value="all">{t("subs.allCategories")}</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {t(c.labelKey)}
            </option>
          ))}
        </select>
        <select
          className="input"
          value={value.frequency}
          onChange={(e) => update("frequency", e.target.value)}
        >
          <option value="all">{t("subs.fields.frequency")}</option>
          {FREQUENCY_OPTIONS.map((f) => (
            <option key={f.value} value={f.value}>
              {t(f.labelKey)}
            </option>
          ))}
        </select>
        <select
          className="input"
          value={value.currency}
          onChange={(e) => update("currency", e.target.value)}
        >
          <option value="all">{t("subs.fields.currency")}</option>
          {CURRENCIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <Input
          id="filter-price"
          type="number"
          min="0"
          step="1"
          placeholder={t("subs.priceRange")}
          value={value.maxPrice || ""}
          onChange={(e) => update("maxPrice", Number.parseFloat(e.target.value) || 0)}
        />
      </div>
      {typeof count === "number" && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t("subs.results", { count })}
        </p>
      )}
    </div>
  );
}
