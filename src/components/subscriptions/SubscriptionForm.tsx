import { useState } from "react";
import type { FormEvent } from "react";
import type { Currency, Frequency, Subscription } from "@/types";
import { useApp } from "@/context/AppContext";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { CATEGORIES } from "@/data/categories";
import { CURRENCIES } from "@/utils/currency";
import { FREQUENCY_OPTIONS, toYearly } from "@/utils/frequency";
import { addMonths, today } from "@/utils/dates";
import { uid } from "@/utils/format";
import { formatCurrency } from "@/utils/currency";
import { monthsPerCycle } from "@/utils/frequency";

interface SubscriptionFormProps {
  initial?: Partial<Subscription>;
  onSubmit: (s: Subscription) => void;
  onCancel: () => void;
}

const emptyForm = (): Subscription => ({
  id: uid(),
  name: "",
  price: 0,
  currency: "EUR",
  frequency: "monthly",
  category: "streaming",
  startDate: today(),
  renewalDate: addMonths(today(), 1),
  logo: "",
  description: "",
  notes: "",
  active: true,
});

export function SubscriptionForm({ initial, onSubmit, onCancel }: SubscriptionFormProps) {
  const { t, settings } = useApp();
  const [form, setForm] = useState<Subscription>({
    ...emptyForm(),
    ...initial,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = <K extends keyof Subscription>(key: K, value: Subscription[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "required";
    if (Number.isNaN(form.price) || form.price < 0) errs.price = "invalid";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    onSubmit(form);
  };

  const yearlyEquiv = toYearly(form.price || 0, form.frequency);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label={t("subs.fields.name")}
        id="sub-name"
        value={form.name}
        onChange={(e) => update("name", e.target.value)}
        required
        error={errors.name ? "Required" : undefined}
        placeholder="Netflix"
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label={t("subs.fields.price")}
          id="sub-price"
          type="number"
          step="0.01"
          min="0"
          value={form.price}
          onChange={(e) => update("price", Number.parseFloat(e.target.value) || 0)}
          error={errors.price ? "Invalid" : undefined}
        />
        <Select
          label={t("subs.fields.currency")}
          id="sub-currency"
          value={form.currency}
          onChange={(e) => update("currency", e.target.value as Currency)}
          options={CURRENCIES.map((c) => ({ value: c, label: c }))}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Select
          label={t("subs.fields.frequency")}
          id="sub-freq"
          value={form.frequency}
          onChange={(e) => {
            const f = e.target.value as Frequency;
            update("frequency", f);
            update("renewalDate", addMonths(form.startDate || today(), monthsPerCycle(f)));
          }}
          options={FREQUENCY_OPTIONS.map((o) => ({ value: o.value, label: t(o.labelKey) }))}
        />
        <Select
          label={t("subs.fields.category")}
          id="sub-cat"
          value={form.category}
          onChange={(e) => update("category", e.target.value as Subscription["category"])}
          options={CATEGORIES.map((c) => ({ value: c.id, label: t(c.labelKey) }))}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input
          label={t("subs.fields.startDate")}
          id="sub-start"
          type="date"
          value={form.startDate}
          onChange={(e) => update("startDate", e.target.value)}
        />
        <Input
          label={t("subs.fields.renewalDate")}
          id="sub-renew"
          type="date"
          value={form.renewalDate}
          onChange={(e) => update("renewalDate", e.target.value)}
        />
      </div>

      <Input
        label={`${t("subs.fields.logo")} (${t("common.optional")})`}
        id="sub-logo"
        value={form.logo}
        onChange={(e) => update("logo", e.target.value)}
        placeholder="https://… or <svg …/>"
      />

      <Input
        label={`${t("subs.fields.tags")} (${t("common.optional")})`}
        id="sub-tags"
        value={(form.tags ?? []).join(", ")}
        onChange={(e) =>
          update(
            "tags",
            e.target.value
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean)
          )
        }
        placeholder="work, family, perso"
      />

      <div className="grid grid-cols-2 gap-3">
        <label className="flex items-start gap-2 rounded-xl border border-slate-200 dark:border-white/10 p-3 cursor-pointer">
          <input
            type="checkbox"
            checked={!!form.pinned}
            onChange={(e) => update("pinned", e.target.checked)}
            className="mt-0.5 accent-brand-600"
          />
          <div>
            <p className="text-sm font-medium">{t("subs.fields.pinned")}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Top of dashboard
            </p>
          </div>
        </label>
        <label className="flex items-start gap-2 rounded-xl border border-slate-200 dark:border-white/10 p-3 cursor-pointer">
          <input
            type="checkbox"
            checked={!!form.trial}
            onChange={(e) => update("trial", e.target.checked)}
            className="mt-0.5 accent-brand-600"
          />
          <div>
            <p className="text-sm font-medium">{t("subs.fields.trial")}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Triggers a trial alert
            </p>
          </div>
        </label>
      </div>

      {form.trial && (
        <Input
          label={t("subs.fields.trialEndDate")}
          id="sub-trial-end"
          type="date"
          value={form.trialEndDate ?? form.renewalDate}
          onChange={(e) => update("trialEndDate", e.target.value)}
        />
      )}

      <Textarea
        label={`${t("subs.fields.description")} (${t("common.optional")})`}
        id="sub-desc"
        value={form.description}
        onChange={(e) => update("description", e.target.value)}
      />

      <div className="rounded-xl border border-brand-200/60 dark:border-brand-500/20 bg-brand-50/60 dark:bg-brand-500/10 p-3 text-sm">
        <span className="text-brand-700 dark:text-brand-300 font-medium">
          {t("subs.equivalent")}:{" "}
        </span>
        <span className="font-semibold">
          {formatCurrency(yearlyEquiv, form.currency, settings.language === "fr" ? "fr-FR" : "en-US")}
        </span>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          {t("common.cancel")}
        </Button>
        <Button type="submit">{t("common.save")}</Button>
      </div>
    </form>
  );
}
