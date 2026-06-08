import { describe, expect, it } from "vitest";
import { toMonthly, toYearly } from "@/utils/frequency";
import { detectDuplicates, totalMonthly } from "@/services/analytics";
import type { Subscription } from "@/types";

const mk = (over: Partial<Subscription> = {}): Subscription => ({
  id: over.id ?? Math.random().toString(36).slice(2),
  name: over.name ?? "Sample",
  price: over.price ?? 10,
  currency: over.currency ?? "EUR",
  frequency: over.frequency ?? "monthly",
  category: over.category ?? "streaming",
  startDate: over.startDate ?? "2024-01-01",
  renewalDate: over.renewalDate ?? "2025-01-01",
  logo: over.logo ?? "",
  description: over.description ?? "",
  notes: over.notes ?? "",
  active: over.active ?? true,
  ...over,
});

describe("frequency conversion", () => {
  it("converts monthly to monthly identity", () => {
    expect(toMonthly(12, "monthly")).toBe(12);
  });
  it("converts yearly to monthly", () => {
    expect(toMonthly(120, "yearly")).toBeCloseTo(10);
  });
  it("converts weekly to yearly", () => {
    expect(toYearly(2, "weekly")).toBeCloseTo(104);
  });
});

describe("totalMonthly", () => {
  it("sums monthly equivalents", () => {
    const subs = [mk({ price: 10, frequency: "monthly" }), mk({ price: 120, frequency: "yearly" })];
    expect(totalMonthly(subs, "EUR")).toBeCloseTo(20, 1);
  });
  it("ignores inactive subscriptions", () => {
    const subs = [mk({ price: 10 }), mk({ price: 50, active: false })];
    expect(totalMonthly(subs, "EUR")).toBeCloseTo(10, 1);
  });
});

describe("detectDuplicates", () => {
  it("flags subscriptions with the same name", () => {
    const subs = [mk({ name: "Netflix", id: "a" }), mk({ name: "netflix", id: "b" })];
    const dups = detectDuplicates(subs);
    expect(dups.length).toBeGreaterThan(0);
  });
});
