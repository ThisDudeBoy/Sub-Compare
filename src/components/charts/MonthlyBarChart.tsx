import { memo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Currency } from "@/types";
import { formatCurrency } from "@/utils/currency";

interface MonthlyBarChartProps {
  data: { month: string; spend: number }[];
  currency: Currency;
  locale: string;
  color?: string;
}

export function MonthlyBarChartBase({
  data,
  currency,
  locale,
  color = "#6366f1",
}: MonthlyBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.9} />
            <stop offset="100%" stopColor={color} stopOpacity={0.4} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(148,163,184,0.18)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "currentColor" }} className="text-slate-500" />
        <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "currentColor" }} className="text-slate-500" />
        <Tooltip
          contentStyle={tooltipStyle}
          cursor={{ fill: "rgba(99,102,241,0.08)" }}
          formatter={(v: number) => formatCurrency(v, currency, locale)}
        />
        <Bar dataKey="spend" radius={[8, 8, 0, 0]} fill="url(#barFill)" />
      </BarChart>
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

export const MonthlyBarChart = memo(MonthlyBarChartBase);
