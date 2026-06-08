import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  BarChart3,
  Bell,
  GitCompareArrows,
  LayoutDashboard,
  ListChecks,
  Menu,
  Moon,
  Settings as SettingsIcon,
  Sun,
  Wallet,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn } from "@/utils/format";

export function AppLayout() {
  const { t, setSettings, resolvedTheme } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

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

  return (
    <div className="min-h-screen lg:flex">
      {/* Sidebar - desktop */}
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
        <SidebarFooter />
      </aside>

      {/* Top bar - mobile */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-slate-200/70 dark:border-white/5 bg-white/80 dark:bg-surface-dark/80 backdrop-blur px-4 py-3">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-white/5"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-semibold">{t("app.name")}</span>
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

      {/* Mobile drawer */}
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
