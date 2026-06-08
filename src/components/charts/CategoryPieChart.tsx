import { memo } from "react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { CategoryStat, Currency } from "@/types";
import { formatCurrency } from "@/utils/currency";

interface CategoryPieChartProps {
  data: CategoryStat[];
  currency: Currency;
  locale: string;
}

function CategoryPieChartBase({ data, currency, locale }: CategoryPieChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[280px] text-sm text-slate-400">
        —
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          dataKey="monthly"
          nameKey="label"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
          stroke="none"
        >
          {data.map((d) => (
            <Cell key={d.category} fill={d.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(value: number) => formatCurrency(value, currency, locale)}
        />
        <Legend
          wrapperStyle={{ fontSize: 12 }}
          iconType="circle"
          formatter={(v) => <span style={{ color: "var(--legend, #475569)" }}>{v}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

const tooltipStyle = {
  background: "rgba(15,23,42,0.92)",
  border: "1px solid rgba(255,255,255,0.06)",
  borderRadius: 12,
  fontSize: 12,
  color: "white",
  padding: "8px 10px",
};

export const CategoryPieChart = memo(CategoryPieChartBase);
