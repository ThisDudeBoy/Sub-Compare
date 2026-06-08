import type { Category, CategoryId } from "@/types";

export const CATEGORIES: Category[] = [
  { id: "streaming", labelKey: "category.streaming", color: "#ef4444" },
  { id: "music", labelKey: "category.music", color: "#22c55e" },
  { id: "cloud", labelKey: "category.cloud", color: "#0ea5e9" },
  { id: "ai", labelKey: "category.ai", color: "#a855f7" },
  { id: "vpn", labelKey: "category.vpn", color: "#14b8a6" },
  { id: "gaming", labelKey: "category.gaming", color: "#f97316" },
  { id: "telecom", labelKey: "category.telecom", color: "#eab308" },
  { id: "internet", labelKey: "category.internet", color: "#3b82f6" },
  { id: "other", labelKey: "category.other", color: "#94a3b8" },
];

export const CATEGORY_MAP: Record<CategoryId, Category> = CATEGORIES.reduce(
  (acc, c) => ({ ...acc, [c.id]: c }),
  {} as Record<CategoryId, Category>
);
