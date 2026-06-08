import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { LayoutGrid, List, Pencil, Pin, Plus, Sparkles, Trash2, Wallet } from "lucide-react";
import type { Subscription } from "@/types";
import { useApp } from "@/context/AppContext";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { Logo } from "@/components/ui/Logo";
import { Select } from "@/components/ui/Input";
import { SubscriptionCard } from "@/components/subscriptions/SubscriptionCard";
import { SubscriptionForm } from "@/components/subscriptions/SubscriptionForm";
import { ServiceCatalog } from "@/components/subscriptions/ServiceCatalog";
import {
  FiltersBar,
  defaultFilters,
  type SubFilters,
} from "@/components/search/FiltersBar";
import { CATEGORY_MAP } from "@/data/categories";
import { toMonthly } from "@/utils/frequency";
import { formatCurrency } from "@/utils/currency";
import { formatDate } from "@/utils/dates";
import { useToast } from "@/components/ui/Toast";

type ViewMode = "cards" | "table";
type SortKey = "pinned" | "name" | "price" | "renewal" | "category";

export function SubscriptionsPage() {
  const {
    subscriptions,
    settings,
    addSubscription,
    updateSubscription,
    removeSubscription,
    duplicateSubscription,
    t,
  } = useApp();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [editing, setEditing] = useState<Subscription | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [filters, setFilters] = useState<SubFilters>(defaultFilters);
  const [view, setView] = useLocalStorage<ViewMode>("sc:subs-view", "cards");
  const [sortKey, setSortKey] = useLocalStorage<SortKey>("sc:subs-sort", "pinned");

  // React to query params from CommandPalette / shortcuts
  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setEditing(null);
      setFormOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete("new");
      setSearchParams(next, { replace: true });
    } else if (searchParams.get("catalog") === "1") {
      setCatalogOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete("catalog");
      setSearchParams(next, { replace: true });
    } else {
      const editId = searchParams.get("edit");
      if (editId) {
        const sub = subscriptions.find((s) => s.id === editId);
        if (sub) {
          setEditing(sub);
          setFormOpen(true);
        }
        const next = new URLSearchParams(searchParams);
        next.delete("edit");
        setSearchParams(next, { replace: true });
      }
    }
  }, [searchParams, setSearchParams, subscriptions]);

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = subscriptions.filter((s) => {
      if (q && !s.name.toLowerCase().includes(q) && !s.tags?.some((tag) => tag.toLowerCase().includes(q))) return false;
      if (filters.category !== "all" && s.category !== filters.category) return false;
      if (filters.frequency !== "all" && s.frequency !== filters.frequency) return false;
      if (filters.currency !== "all" && s.currency !== filters.currency) return false;
      if (filters.maxPrice > 0 && toMonthly(s.price, s.frequency) > filters.maxPrice)
        return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortKey === "pinned") {
        if (!!b.pinned !== !!a.pinned) return Number(!!b.pinned) - Number(!!a.pinned);
        return a.name.localeCompare(b.name);
      }
      if (sortKey === "name") return a.name.localeCompare(b.name);
      if (sortKey === "price")
        return toMonthly(b.price, b.frequency) - toMonthly(a.price, a.frequency);
      if (sortKey === "renewal") return a.renewalDate.localeCompare(b.renewalDate);
      if (sortKey === "category") return a.category.localeCompare(b.category);
      return 0;
    });
  }, [subscriptions, filters, sortKey]);

  const handleSubmit = (s: Subscription) => {
    if (editing) {
      updateSubscription(s);
      toast.success(t("toast.updated"));
    } else {
      addSubscription(s);
      toast.success(t("toast.added"));
    }
    setFormOpen(false);
    setEditing(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm(t("subs.confirmDelete"))) {
      removeSubscription(id);
      toast.success(t("toast.deleted"));
    }
  };

  const handleDuplicate = (id: string) => {
    duplicateSubscription(id);
    toast.success(t("toast.duplicated"));
  };

  const togglePin = (s: Subscription) => {
    updateSubscription({ ...s, pinned: !s.pinned });
  };

  const locale = settings.language === "fr" ? "fr-FR" : "en-US";

  return (
    <div className="space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t("subs.title")}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t("subs.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            leftIcon={<Sparkles className="h-4 w-4" />}
            onClick={() => setCatalogOpen(true)}
          >
            {t("subs.fromCatalog")}
          </Button>
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            {t("subs.fromScratch")}
          </Button>
        </div>
      </header>

      <FiltersBar value={filters} onChange={setFilters} count={filtered.length} />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            {t("subs.sort.label")}
          </span>
          <Select
            id="sub-sort"
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="!py-1.5 !text-xs"
            options={[
              { value: "pinned", label: t("subs.sort.pinned") },
              { value: "name", label: t("subs.sort.name") },
              { value: "price", label: t("subs.sort.price") },
              { value: "renewal", label: t("subs.sort.renewal") },
              { value: "category", label: t("subs.sort.category") },
            ]}
          />
        </div>
        <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-0.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setView("cards")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              view === "cards"
                ? "bg-brand-500 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            {t("subs.view.cards")}
          </button>
          <button
            type="button"
            onClick={() => setView("table")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              view === "table"
                ? "bg-brand-500 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            {t("subs.view.table")}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Wallet className="h-5 w-5" />}
          title={t("subs.empty")}
          description={t("subs.emptyHint")}
          action={
            <Button
              onClick={() => setCatalogOpen(true)}
              leftIcon={<Sparkles className="h-4 w-4" />}
            >
              {t("subs.fromCatalog")}
            </Button>
          }
        />
      ) : view === "cards" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((s) => (
            <SubscriptionCard
              key={s.id}
              sub={s}
              onEdit={(x) => {
                setEditing(x);
                setFormOpen(true);
              }}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
              onTogglePin={togglePin}
            />
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-white/5 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">
                    {t("subs.fields.name")}
                  </th>
                  <th className="text-left px-4 py-3 font-medium">
                    {t("subs.fields.category")}
                  </th>
                  <th className="text-right px-4 py-3 font-medium">
                    {t("dashboard.monthly")}
                  </th>
                  <th className="text-left px-4 py-3 font-medium">
                    {t("subs.fields.frequency")}
                  </th>
                  <th className="text-left px-4 py-3 font-medium">
                    {t("subs.fields.renewalDate")}
                  </th>
                  <th className="text-right px-4 py-3 font-medium">
                    {t("common.actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {filtered.map((s) => {
                  const cat = CATEGORY_MAP[s.category];
                  return (
                    <tr
                      key={s.id}
                      className="hover:bg-slate-50/60 dark:hover:bg-white/[0.03] cursor-pointer"
                      onClick={() => navigate(`/subscriptions/${s.id}`)}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Logo svg={s.logo} name={s.name} size={32} className="rounded-lg overflow-hidden flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium flex items-center gap-1.5">
                              {s.pinned && (
                                <Pin className="h-3 w-3 fill-current text-amber-500" />
                              )}
                              {s.name}
                            </p>
                            {s.trial && (
                              <Badge color="#f59e0b">{t("subs.trialBadge")}</Badge>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge color={cat?.color}>
                          {t(cat?.labelKey ?? "category.other")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">
                        {formatCurrency(
                          toMonthly(s.price, s.frequency),
                          s.currency,
                          locale
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                        {t(`frequency.${s.frequency}`)}
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                        {formatDate(s.renewalDate, settings.dateFormat)}
                      </td>
                      <td
                        className="px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            className="btn-ghost !px-2 !py-1.5 text-xs"
                            onClick={() => {
                              setEditing(s);
                              setFormOpen(true);
                            }}
                            aria-label={t("common.edit")}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            className="btn-ghost !px-2 !py-1.5 text-xs"
                            onClick={() => togglePin(s)}
                            aria-label={s.pinned ? t("subs.unpin") : t("subs.pin")}
                          >
                            <Pin
                              className={`h-3.5 w-3.5 ${s.pinned ? "fill-current text-amber-500" : ""}`}
                            />
                          </button>
                          <button
                            type="button"
                            className="btn-ghost !px-2 !py-1.5 text-xs text-red-500"
                            onClick={() => handleDelete(s.id)}
                            aria-label={t("common.delete")}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        title={editing ? t("common.edit") : t("common.add")}
        size="lg"
      >
        <SubscriptionForm
          initial={editing ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      </Modal>

      <Modal
        open={catalogOpen}
        onClose={() => setCatalogOpen(false)}
        title={t("catalog.title")}
        description={t("catalog.subtitle")}
        size="xl"
      >
        <ServiceCatalog
          onAdd={(s) => {
            addSubscription(s);
            toast.success(t("toast.added"));
            setCatalogOpen(false);
          }}
        />
      </Modal>
    </div>
  );
}
