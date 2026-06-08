import { describe, expect, it } from "vitest";
import { validateSubscriptions } from "@/services/validation";

describe("validateSubscriptions", () => {
  it("rejects non-array input", () => {
    const r = validateSubscriptions({ foo: "bar" });
    expect(r.valid.length).toBe(0);
    expect(r.errors.length).toBeGreaterThan(0);
  });

  it("keeps valid subscriptions and rejects invalid ones", () => {
    const r = validateSubscriptions([
      {
        id: "a",
        name: "Netflix",
        price: 12,
        currency: "EUR",
        frequency: "monthly",
        category: "streaming",
        startDate: "2024-01-01",
        renewalDate: "2025-01-01",
        active: true,
      },
      { id: "b", name: "" }, // invalid: empty name
    ]);
    expect(r.valid.length).toBe(1);
    expect(r.errors.length).toBeGreaterThan(0);
  });
});
