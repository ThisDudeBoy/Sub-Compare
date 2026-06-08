import type { Settings, Subscription } from "@/types";

const KEYS = {
  subscriptions: "sc:subscriptions",
  settings: "sc:settings",
  theme: "sc:theme",
} as const;

const safeParse = <T>(raw: string | null, fallback: T): T => {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

export const DEFAULT_SETTINGS: Settings = {
  defaultCurrency: "EUR",
  theme: "system",
  language: "fr",
  dateFormat: "dd/MM/yyyy",
  renewalAlertDays: 7,
  forgottenThresholdMonths: 3,
  monthlyBudget: 0,
  onboardingCompleted: false,
};

export const storage = {
  loadSubscriptions(): Subscription[] {
    if (typeof window === "undefined") return [];
    return safeParse<Subscription[]>(
      window.localStorage.getItem(KEYS.subscriptions),
      []
    );
  },
  saveSubscriptions(list: Subscription[]) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(KEYS.subscriptions, JSON.stringify(list));
  },
  loadSettings(): Settings {
    if (typeof window === "undefined") return DEFAULT_SETTINGS;
    return {
      ...DEFAULT_SETTINGS,
      ...safeParse<Partial<Settings>>(
        window.localStorage.getItem(KEYS.settings),
        {}
      ),
    };
  },
  saveSettings(s: Settings) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(KEYS.settings, JSON.stringify(s));
  },
  clearAll() {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(KEYS.subscriptions);
    window.localStorage.removeItem(KEYS.settings);
  },
};

export const STORAGE_KEYS = KEYS;
