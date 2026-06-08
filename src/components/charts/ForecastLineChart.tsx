import { memo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Currency, ForecastPoint } from "@/types";
import { formatCurrency } from "@/utils/currency";

interface ForecastLineChartProps {
  data: ForecastPoint[];
  currency: Currency;
  locale: string;
  showCumulative?: boolean;
}

export function ForecastLineChartBase({
  data,
  currency,
  locale,
  showCumulative = true,
}: ForecastLineChartProps) {
  if (showCumulative) {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(148,163,184,0.18)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "currentColor" }} className="text-slate-500" />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "currentColor" }} className="text-slate-500" />
          <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatCurrency(v, currency, locale)} />
          <Area type="monotone" dataKey="cumulative" stroke="#6366f1" strokeWidth={2.5} fill="url(#areaFill)" />
        </AreaChart>
      </ResponsiveContainer>
    );
  }
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
        <CartesianGrid stroke="rgba(148,163,184,0.18)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "currentColor" }} className="text-slate-500" />
        <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "currentColor" }} className="text-slate-500" />
        <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatCurrency(v, currency, locale)} />
        <Line type="monotone" dataKey="spend" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 3 }} />
      </LineChart>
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

export const ForecastLineChart = memo(ForecastLineChartBase);
