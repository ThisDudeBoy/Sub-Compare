import { useRef } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { Input } from "@/components/ui/Input";
import { CURRENCIES } from "@/utils/currency";
import { downloadJson, parseImport } from "@/services/importExport";
import type { Currency, DateFormat, Language, ThemePreference } from "@/types";

export function SettingsPage() {
  const {
    settings,
    setSettings,
    subscriptions,
    setSubscriptions,
    resetAll,
    t,
  } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result);
        const { subscriptions: subs, settings: imported } = parseImport(text);
        setSubscriptions(subs);
        if (imported) {
          setSettings((s) => ({ ...s, ...imported }));
        }
      } catch (e) {
        window.alert(`Import failed: ${(e as Error).message}`);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t("settings.title")}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("settings.subtitle")}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card padding="md" className="space-y-4">
          <h3 className="text-sm font-semibold">General</h3>
          <Select
            id="set-currency"
            label={t("settings.currency")}
            value={settings.defaultCurrency}
            onChange={(e) =>
              setSettings((s) => ({ ...s, defaultCurrency: e.target.value as Currency }))
            }
            options={CURRENCIES.map((c) => ({ value: c, label: c }))}
          />
          <Select
            id="set-language"
            label={t("settings.language")}
            value={settings.language}
            onChange={(e) =>
              setSettings((s) => ({ ...s, language: e.target.value as Language }))
            }
            options={[
              { value: "fr", label: "Français" },
              { value: "en", label: "English" },
            ]}
          />
          <Select
            id="set-theme"
            label={t("settings.theme")}
            value={settings.theme}
            onChange={(e) =>
              setSettings((s) => ({ ...s, theme: e.target.value as ThemePreference }))
            }
            options={[
              { value: "system", label: t("settings.theme.system") },
              { value: "light", label: t("settings.theme.light") },
              { value: "dark", label: t("settings.theme.dark") },
            ]}
          />
          <Select
            id="set-date"
            label={t("settings.dateFormat")}
            value={settings.dateFormat}
            onChange={(e) =>
              setSettings((s) => ({ ...s, dateFormat: e.target.value as DateFormat }))
            }
            options={[
              { value: "dd/MM/yyyy", label: "DD/MM/YYYY" },
              { value: "MM/dd/yyyy", label: "MM/DD/YYYY" },
              { value: "yyyy-MM-dd", label: "YYYY-MM-DD" },
            ]}
          />
        </Card>

        <Card padding="md" className="space-y-4">
          <h3 className="text-sm font-semibold">{t("nav.alerts")}</h3>
          <Input
            id="set-renewal"
            type="number"
            min="1"
            max="60"
            label={t("settings.renewalAlertDays")}
            value={settings.renewalAlertDays}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                renewalAlertDays: Math.max(1, Number.parseInt(e.target.value, 10) || 1),
              }))
            }
          />
          <Input
            id="set-forgotten"
            type="number"
            min="1"
            max="36"
            label={t("settings.forgottenMonths")}
            value={settings.forgottenThresholdMonths}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                forgottenThresholdMonths: Math.max(1, Number.parseInt(e.target.value, 10) || 1),
              }))
            }
          />
        </Card>
      </div>

      <Card padding="md" className="space-y-3">
        <h3 className="text-sm font-semibold">{t("common.import")} / {t("common.export")}</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {subscriptions.length} subscription(s) on this device.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={() => downloadJson(subscriptions, settings)}
          >
            {t("common.export")}
          </Button>
          <Button
            variant="secondary"
            leftIcon={<Upload className="h-4 w-4" />}
            onClick={() => fileRef.current?.click()}
          >
            {t("common.import")}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImport(f);
              e.target.value = "";
            }}
          />
        </div>
      </Card>

      <Card padding="md" className="border-red-300/60 dark:border-red-500/20">
        <h3 className="text-sm font-semibold text-red-700 dark:text-red-300">
          {t("settings.danger")}
        </h3>
        <p className="mt-1 text-xs text-red-700/80 dark:text-red-300/80">
          {t("settings.dangerHint")}
        </p>
        <div className="mt-3">
          <Button
            variant="danger"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => {
              if (window.confirm(t("settings.confirmReset"))) {
                resetAll();
              }
            }}
          >
            {t("common.reset")}
          </Button>
        </div>
      </Card>
    </div>
  );
}
