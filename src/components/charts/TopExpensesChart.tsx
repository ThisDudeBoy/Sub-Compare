import { memo } from "react";
import type { Currency } from "@/types";
import { formatCurrency } from "@/utils/currency";

interface TopExpensesChartProps {
  data: { id: string; name: string; monthly: number; color: string }[];
  currency: Currency;
  locale: string;
}

export function TopExpensesChartBase({ data, currency, locale }: TopExpensesChartProps) {
  if (data.length === 0) {
    return (
      <p className="text-sm text-slate-400 text-center py-10">—</p>
    );
  }
  const max = Math.max(...data.map((d) => d.monthly), 1);
  return (
    <ul className="space-y-3">
      {data.map((d) => {
        const pct = (d.monthly / max) * 100;
        return (
          <li key={d.id}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-medium truncate pr-3 text-slate-700 dark:text-slate-300">
                {d.name}
              </span>
              <span className="font-semibold whitespace-nowrap">
                {formatCurrency(d.monthly, currency, locale)}
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, backgroundColor: d.color }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}


export const TopExpensesChart = memo(TopExpensesChartBase);
