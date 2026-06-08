import type { DateFormat } from "@/types";

const pad = (n: number) => String(n).padStart(2, "0");

export const toISODate = (d: Date): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromISODate = (iso: string): Date => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

export const formatDate = (
  iso: string | undefined,
  format: DateFormat = "dd/MM/yyyy"
): string => {
  if (!iso) return "—";
  const d = fromISODate(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  switch (format) {
    case "MM/dd/yyyy":
      return `${mm}/${dd}/${yyyy}`;
    case "yyyy-MM-dd":
      return `${yyyy}-${mm}-${dd}`;
    default:
      return `${dd}/${mm}/${yyyy}`;
  }
};

export const addMonths = (iso: string, months: number): string => {
  const d = fromISODate(iso);
  d.setMonth(d.getMonth() + Math.round(months));
  return toISODate(d);
};

export const daysBetween = (a: string, b: string): number => {
  const ms = fromISODate(b).getTime() - fromISODate(a).getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
};

export const today = (): string => toISODate(new Date());
