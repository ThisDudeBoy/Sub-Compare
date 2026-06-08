import type { Subscription } from "@/types";
import { CATALOG_BY_ID } from "@/data/catalog";
import { addMonths, today } from "@/utils/dates";
import { monthsPerCycle } from "@/utils/frequency";
import { uid } from "@/utils/format";

const pick = (id: string, overrides: Partial<Subscription> = {}): Subscription => {
  const c = CATALOG_BY_ID[id];
  return {
    id: uid(),
    name: c.name,
    price: c.estimatedPrice,
    currency: c.currency,
    frequency: c.frequency,
    category: c.category,
    startDate: today(),
    renewalDate: addMonths(today(), monthsPerCycle(c.frequency)),
    logo: c.logo,
    description: c.description,
    active: true,
    ...overrides,
  };
};

/**
 * A small, realistic set of demo subscriptions used both for first-run
 * onboarding and the "Load demo data" action in Settings.
 */
export const buildDemoData = (): Subscription[] => {
  const t = today();
  return [
    pick("netflix", { renewalDate: addMonths(t, 0) }),
    pick("spotify", { renewalDate: addMonths(t, 1) }),
    pick("disney-plus", { renewalDate: addMonths(t, 1) }),
    pick("chatgpt-plus", {
      pinned: true,
      tags: ["work"],
      renewalDate: addMonths(t, 1),
    }),
    pick("icloud", { tags: ["family"] }),
    pick("nordvpn", { renewalDate: addMonths(t, 1) }),
    pick("freebox"),
    pick("free-mobile", { renewalDate: addMonths(t, 1) }),
    pick("xbox-game-pass", {
      trial: true,
      trialEndDate: addMonths(t, 0),
    }),
  ];
};
