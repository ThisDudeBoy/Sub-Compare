import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Settings, Subscription } from "@/types";
import { DEFAULT_SETTINGS, STORAGE_KEYS, storage } from "@/services/storage";
import { createTranslator } from "@/i18n";

interface AppContextValue {
  subscriptions: Subscription[];
  settings: Settings;
  setSubscriptions: React.Dispatch<React.SetStateAction<Subscription[]>>;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
  addSubscription: (s: Subscription) => void;
  updateSubscription: (s: Subscription) => void;
  removeSubscription: (id: string) => void;
  duplicateSubscription: (id: string) => void;
  resetAll: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  resolvedTheme: "light" | "dark";
}

const AppContext = createContext<AppContextValue | null>(null);

const getResolvedTheme = (pref: Settings["theme"]): "light" | "dark" => {
  if (typeof window === "undefined") return "light";
  if (pref === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  return pref;
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() =>
    storage.loadSubscriptions()
  );
  const [settings, setSettings] = useState<Settings>(() =>
    storage.loadSettings()
  );
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">(() =>
    getResolvedTheme(storage.loadSettings().theme)
  );

  // Persist subscriptions on change.
  useEffect(() => {
    storage.saveSubscriptions(subscriptions);
  }, [subscriptions]);

  // Persist settings on change.
  useEffect(() => {
    storage.saveSettings(settings);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, settings.theme);
    } catch {
      /* ignore */
    }
    setResolvedTheme(getResolvedTheme(settings.theme));
  }, [settings]);

  // React to OS theme changes when in `system` mode.
  useEffect(() => {
    if (settings.theme !== "system") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => setResolvedTheme(mql.matches ? "dark" : "light");
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [settings.theme]);

  // Apply class on <html>.
  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    root.lang = settings.language;
  }, [resolvedTheme, settings.language]);

  const t = useMemo(() => createTranslator(settings.language), [settings.language]);

  const value = useMemo<AppContextValue>(
    () => ({
      subscriptions,
      settings,
      setSubscriptions,
      setSettings,
      addSubscription: (s) => setSubscriptions((prev) => [...prev, s]),
      updateSubscription: (s) =>
        setSubscriptions((prev) =>
          prev.map((x) => (x.id === s.id ? s : x))
        ),
      removeSubscription: (id) =>
        setSubscriptions((prev) => prev.filter((x) => x.id !== id)),
      duplicateSubscription: (id) =>
        setSubscriptions((prev) => {
          const found = prev.find((x) => x.id === id);
          if (!found) return prev;
          const copy: Subscription = {
            ...found,
            id: `${found.id}_copy_${Date.now().toString(36)}`,
            name: `${found.name} (copy)`,
          };
          return [...prev, copy];
        }),
      resetAll: () => {
        storage.clearAll();
        setSubscriptions([]);
        setSettings(DEFAULT_SETTINGS);
      },
      t,
      resolvedTheme,
    }),
    [subscriptions, settings, t, resolvedTheme]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};
