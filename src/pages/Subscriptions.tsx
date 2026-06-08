import { useMemo, useState } from "react";
import { Plus, Sparkles, Wallet } from "lucide-react";
import type { Subscription } from "@/types";
import { useApp } from "@/context/AppContext";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { SubscriptionCard } from "@/components/subscriptions/SubscriptionCard";
import { SubscriptionForm } from "@/components/subscriptions/SubscriptionForm";
import { ServiceCatalog } from "@/components/subscriptions/ServiceCatalog";
import {
  FiltersBar,
  defaultFilters,
  type SubFilters,
} from "@/components/search/FiltersBar";
import { toMonthly } from "@/utils/frequency";

export function SubscriptionsPage() {
  const {
    subscriptions,
    addSubscription,
    updateSubscription,
    removeSubscription,
    duplicateSubscription,
    t,
  } = useApp();

  const [editing, setEditing] = useState<Subscription | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [filters, setFilters] = useState<SubFilters>(defaultFilters);

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return subscriptions.filter((s) => {
      if (q && !s.name.toLowerCase().includes(q)) return false;
      if (filters.category !== "all" && s.category !== filters.category) return false;
      if (filters.frequency !== "all" && s.frequency !== filters.frequency) return false;
      if (filters.currency !== "all" && s.currency !== filters.currency) return false;
      if (filters.maxPrice > 0 && toMonthly(s.price, s.frequency) > filters.maxPrice) return false;
      return true;
    });
  }, [subscriptions, filters]);

  const handleSubmit = (s: Subscription) => {
    if (editing) {
      updateSubscription(s);
    } else {
      addSubscription(s);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm(t("subs.confirmDelete"))) {
      removeSubscription(id);
    }
  };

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

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Wallet className="h-5 w-5" />}
          title={t("subs.empty")}
          description={t("subs.emptyHint")}
          action={
            <Button onClick={() => setCatalogOpen(true)} leftIcon={<Sparkles className="h-4 w-4" />}>
              {t("subs.fromCatalog")}
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((s) => (
            <SubscriptionCard
              key={s.id}
              sub={s}
              onEdit={(x) => {
                setEditing(x);
                setFormOpen(true);
              }}
              onDuplicate={duplicateSubscription}
              onDelete={handleDelete}
            />
          ))}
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
            setCatalogOpen(false);
          }}
        />
      </Modal>
    </div>
  );
}
