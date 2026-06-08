import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  Command,
  Download,
  GitCompareArrows,
  LayoutDashboard,
  ListChecks,
  Moon,
  Plus,
  Search,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  Upload,
  Wallet,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn } from "@/utils/format";

interface PaletteAction {
  id: string;
  label: string;
  hint?: string;
  icon: typeof Command;
  group: string;
  run: () => void;
  keywords?: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onAddSubscription: () => void;
  onOpenCatalog: () => void;
  onExport: () => void;
  onImport: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onAddSubscription,
  onOpenCatalog,
  onExport,
  onImport,
}: CommandPaletteProps) {
  const navigate = useNavigate();
  const { t, setSettings, resolvedTheme, subscriptions } = useApp();
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<PaletteAction[]>(() => {
    const nav = (path: string) => () => {
      navigate(path);
      onClose();
    };
    const base: PaletteAction[] = [
      {
        id: "go-dashboard",
        label: t("nav.dashboard"),
        icon: LayoutDashboard,
        group: t("common.search"),
        run: nav("/"),
        keywords: "dashboard home",
      },
      {
        id: "go-subs",
        label: t("nav.subscriptions"),
        icon: Wallet,
        group: t("common.search"),
        run: nav("/subscriptions"),
      },
      {
        id: "go-compare",
        label: t("nav.compare"),
        icon: GitCompareArrows,
        group: t("common.search"),
        run: nav("/compare"),
      },
      {
        id: "go-sim",
        label: t("nav.simulator"),
        icon: ListChecks,
        group: t("common.search"),
        run: nav("/simulator"),
      },
      {
        id: "go-analytics",
        label: t("nav.analytics"),
        icon: BarChart3,
        group: t("common.search"),
        run: nav("/analytics"),
      },
      {
        id: "go-alerts",
        label: t("nav.alerts"),
        icon: Bell,
        group: t("common.search"),
        run: nav("/alerts"),
      },
      {
        id: "go-settings",
        label: t("nav.settings"),
        icon: SettingsIcon,
        group: t("common.search"),
        run: nav("/settings"),
      },
      {
        id: "add-sub",
        label: t("subs.fromScratch"),
        icon: Plus,
        hint: "N",
        group: t("common.add"),
        run: () => {
          onAddSubscription();
          onClose();
        },
      },
      {
        id: "open-catalog",
        label: t("subs.fromCatalog"),
        icon: Sparkles,
        group: t("common.add"),
        run: () => {
          onOpenCatalog();
          onClose();
        },
      },
      {
        id: "export",
        label: t("common.export"),
        icon: Download,
        group: t("settings.title"),
        run: () => {
          onExport();
          onClose();
        },
      },
      {
        id: "import",
        label: t("common.import"),
        icon: Upload,
        group: t("settings.title"),
        run: () => {
          onImport();
          onClose();
        },
      },
      {
        id: "toggle-theme",
        label:
          resolvedTheme === "dark" ? t("settings.theme.light") : t("settings.theme.dark"),
        icon: resolvedTheme === "dark" ? Sun : Moon,
        group: t("settings.title"),
        run: () => {
          setSettings((s) => ({
            ...s,
            theme: resolvedTheme === "dark" ? "light" : "dark",
          }));
          onClose();
        },
      },
    ];

    const subs: PaletteAction[] = subscriptions.slice(0, 50).map((s) => ({
      id: `sub-${s.id}`,
      label: s.name,
      icon: Wallet,
      group: t("subs.title"),
      run: () => {
        navigate(`/subscriptions?sub=${encodeURIComponent(s.id)}`);
        onClose();
      },
      keywords: `${s.category} ${s.description ?? ""}`,
    }));

    return [...base, ...subs];
  }, [navigate, onClose, onAddSubscription, onOpenCatalog, onExport, onImport, t, setSettings, resolvedTheme, subscriptions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) =>
      `${a.label} ${a.keywords ?? ""} ${a.group}`.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setHighlight(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [open]);

  useEffect(() => {
    setHighlight(0);
  }, [query]);

  if (!open) return null;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(filtered.length - 1, h + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(0, h - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[highlight]?.run();
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  const grouped = filtered.reduce<Record<string, PaletteAction[]>>((acc, a) => {
    (acc[a.group] = acc[a.group] || []).push(a);
    return acc;
  }, {});

  let runningIndex = -1;

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center p-4 pt-[12vh]">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-xl card overflow-hidden animate-scale-in"
        onKeyDown={onKey}
      >
        <div className="flex items-center gap-2 border-b border-slate-200/70 dark:border-white/5 px-4">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("common.search") + "…"}
            className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-slate-400"
          />
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-slate-200 dark:border-white/10 text-slate-500">
            Esc
          </kbd>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2 scrollbar-thin">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">No result</p>
          ) : (
            Object.entries(grouped).map(([group, items]) => (
              <div key={group} className="mb-2 last:mb-0">
                <p className="px-3 pt-2 pb-1 text-[10px] uppercase tracking-wider text-slate-400">
                  {group}
                </p>
                {items.map((a) => {
                  runningIndex += 1;
                  const idx = runningIndex;
                  const active = idx === highlight;
                  return (
                    <button
                      type="button"
                      key={a.id}
                      onMouseEnter={() => setHighlight(idx)}
                      onClick={() => a.run()}
                      className={cn(
                        "w-full flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                        active
                          ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200"
                          : "hover:bg-slate-100 dark:hover:bg-white/5"
                      )}
                    >
                      <a.icon className="h-4 w-4 flex-shrink-0" />
                      <span className="flex-1 truncate">{a.label}</span>
                      {a.hint && (
                        <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-current opacity-50">
                          {a.hint}
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-slate-200/70 dark:border-white/5 px-4 py-2 text-[10px] text-slate-500">
          <span className="flex items-center gap-1">
            <kbd className="font-mono px-1 border border-slate-200 dark:border-white/10 rounded">
              ↑↓
            </kbd>{" "}
            navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="font-mono px-1 border border-slate-200 dark:border-white/10 rounded">
              ↵
            </kbd>{" "}
            select
          </span>
        </div>
      </div>
    </div>
  );
}
