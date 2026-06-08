import { useCallback, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  Command,
  GitCompareArrows,
  LayoutDashboard,
  ListChecks,
  Menu,
  Moon,
  Search,
  Settings as SettingsIcon,
  Sun,
  Wallet,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn } from "@/utils/format";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { useToast } from "@/components/ui/Toast";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import {
  downloadJson,
  parseImport,
  readFileAsText,
} from "@/services/importExport";

export function AppLayout() {
  const {
    t,
    settings,
    setSettings,
    subscriptions,
    setSubscriptions,
    resolvedTheme,
  } = useApp();
  const toast = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);

  const items = [
    { to: "/", end: true, label: t("nav.dashboard"), icon: LayoutDashboard },
    { to: "/subscriptions", label: t("nav.subscriptions"), icon: Wallet },
    { to: "/compare", label: t("nav.compare"), icon: GitCompareArrows },
    { to: "/simulator", label: t("nav.simulator"), icon: ListChecks },
    { to: "/analytics", label: t("nav.analytics"), icon: BarChart3 },
    { to: "/alerts", label: t("nav.alerts"), icon: Bell },
    { to: "/settings", label: t("nav.settings"), icon: SettingsIcon },
  ];

  const toggleTheme = () => {
    setSettings((s) => ({
      ...s,
      theme: resolvedTheme === "dark" ? "light" : "dark",
    }));
  };

  const handleImportFile = useCallback(
    async (file: File) => {
      try {
        const text = await readFileAsText(file);
        const { subscriptions: subs, settings: imported, errors } = parseImport(text);
        setSubscriptions(subs);
        if (imported) {
          setSettings((s) => ({ ...s, ...imported }));
        }
        toast.success(t("toast.importSuccess", { count: subs.length }));
        if (errors.length > 0) {
          toast.warn(t("toast.importErrors", { count: errors.length }));
        }
      } catch (e) {
        toast.error((e as Error).message);
      }
    },
    [setSubscriptions, setSettings, t, toast]
  );

  const handleExport = useCallback(() => {
    downloadJson(subscriptions, settings);
    toast.success(t("toast.exportSuccess"));
  }, [subscriptions, settings, t, toast]);

  const triggerAddSubscription = useCallback(() => {
    navigate("/subscriptions?new=1");
  }, [navigate]);

  const triggerOpenCatalog = useCallback(() => {
    navigate("/subscriptions?catalog=1");
  }, [navigate]);

  const triggerImport = useCallback(() => {
    fileRef.current?.click();
  }, []);

  useKeyboardShortcuts([
    {
      key: "k",
      meta: true,
      global: true,
      handler: (e) => {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      },
    },
    {
      key: "/",
      handler: (e) => {
        e.preventDefault();
        setPaletteOpen(true);
      },
    },
    {
      key: "n",
      handler: (e) => {
        e.preventDefault();
        triggerAddSubscription();
      },
    },
  ]);

  useEffect(() => {
    const onDragEnter = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes("Files")) return;
      dragDepthRef.current += 1;
      setDragging(true);
    };
    const onDragLeave = () => {
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) setDragging(false);
    };
    const onDragOver = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes("Files")) e.preventDefault();
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      dragDepthRef.current = 0;
      setDragging(false);
      const file = e.dataTransfer?.files?.[0];
      if (file && file.name.endsWith(".json")) {
        void handleImportFile(file);
      }
    };
    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("drop", onDrop);
    };
  }, [handleImportFile]);

  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:border-r lg:border-slate-200/70 lg:dark:border-white/5 lg:bg-white/60 lg:dark:bg-surface-dark-muted/60 lg:backdrop-blur">
        <SidebarBrand />
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
          {items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.end}
              className={({ isActive }) =>
                cn("nav-link", isActive && "nav-link-active")
              }
            >
              <it.icon className="h-4 w-4" />
              {it.label}
            </NavLink>
          ))}
        </nav>
        <div className="px-3 pb-2">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="w-full flex items-center justify-between rounded-xl border border-slate-200/70 dark:border-white/10 bg-white/60 dark:bg-white/5 px-3 py-2 text-xs text-slate-500 dark:text-slate-400 hover:border-brand-300 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" /> {t("common.search")}
            </span>
            <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10">
              Ctrl+K
            </kbd>
          </button>
        </div>
        <SidebarFooter />
      </aside>

      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-slate-200/70 dark:border-white/5 bg-white/80 dark:bg-surface-dark/80 backdrop-blur px-4 py-3">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-white/5"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="flex-1 max-w-[260px] flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/10 px-3 py-1.5 text-xs text-slate-500"
        >
          <Search className="h-3.5 w-3.5" /> {t("common.search")}
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-white/5"
          aria-label="Toggle theme"
        >
          {resolvedTheme === "dark" ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </button>
      </header>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-72 flex-col border-r border-slate-200/70 dark:border-white/5 bg-white dark:bg-surface-dark-muted">
            <div className="flex items-center justify-between p-4">
              <SidebarBrand />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-white/5"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto scrollbar-thin">
              {items.map((it) => (
                <NavLink
                  key={it.to}
                  to={it.to}
                  end={it.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn("nav-link", isActive && "nav-link-active")
                  }
                >
                  <it.icon className="h-4 w-4" />
                  {it.label}
                </NavLink>
              ))}
            </nav>
            <SidebarFooter />
          </aside>
        </div>
      )}

      <main className="flex-1 lg:pl-64">
        <div className="hidden lg:flex items-center justify-end gap-2 px-8 pt-6">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="rounded-xl border border-slate-200/70 dark:border-white/10 bg-white dark:bg-white/5 p-2 hover:bg-slate-50 dark:hover:bg-white/10 transition-colors"
            aria-label="Command palette"
            title="Command palette (Ctrl+K)"
          >
            <Command className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl border border-slate-200/70 dark:border-white/10 bg-white dark:bg-white/5 p-2 hover:bg-slate-50 dark:hover:bg-white/10 transition-colors"
            aria-label="Toggle theme"
            title="Toggle theme"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
        <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-7xl mx-auto animate-fade-in">
          <Outlet />
        </div>
      </main>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onAddSubscription={triggerAddSubscription}
        onOpenCatalog={triggerOpenCatalog}
        onExport={handleExport}
        onImport={triggerImport}
      />

      <input
        ref={fileRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleImportFile(f);
          e.target.value = "";
        }}
      />

      {dragging && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-8 pointer-events-none">
          <div className="w-full h-full max-w-3xl max-h-[60vh] rounded-3xl border-2 border-dashed border-brand-400 bg-brand-50/80 dark:bg-brand-500/20 backdrop-blur flex flex-col items-center justify-center text-brand-700 dark:text-brand-200">
            <p className="text-lg font-semibold">Drop your JSON file</p>
            <p className="mt-1 text-sm opacity-80">
              We&apos;ll import its subscriptions automatically.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function SidebarBrand() {
  return (
    <div className="flex items-center gap-3 px-5 py-5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-glow">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 16 L9 11 L13 15 L20 8" />
          <circle cx="20" cy="8" r="1.6" fill="currentColor" />
          <circle cx="4" cy="16" r="1.4" fill="currentColor" />
        </svg>
      </span>
      <div className="flex flex-col">
        <span className="text-sm font-semibold tracking-tight">Subscription</span>
        <span className="text-xs text-slate-500 dark:text-slate-400">Compare</span>
      </div>
    </div>
  );
}

function SidebarFooter() {
  const { t } = useApp();
  return (
    <div className="border-t border-slate-200/70 dark:border-white/5 p-4">
      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        {t("app.tagline")}
      </p>
    </div>
  );
}
