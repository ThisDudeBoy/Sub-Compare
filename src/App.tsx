import { lazy, Suspense, useEffect } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppProvider } from "@/context/AppContext";
import { AppLayout } from "@/layouts/AppLayout";
import { ToastProvider } from "@/components/ui/Toast";
import { Onboarding } from "@/components/onboarding/Onboarding";

const DashboardPage = lazy(() =>
  import("@/pages/Dashboard").then((m) => ({ default: m.DashboardPage }))
);
const SubscriptionsPage = lazy(() =>
  import("@/pages/Subscriptions").then((m) => ({ default: m.SubscriptionsPage }))
);
const ComparePage = lazy(() =>
  import("@/pages/Compare").then((m) => ({ default: m.ComparePage }))
);
const SimulatorPage = lazy(() =>
  import("@/pages/Simulator").then((m) => ({ default: m.SimulatorPage }))
);
const AnalyticsPage = lazy(() =>
  import("@/pages/Analytics").then((m) => ({ default: m.AnalyticsPage }))
);
const AlertsPage = lazy(() =>
  import("@/pages/Alerts").then((m) => ({ default: m.AlertsPage }))
);
const SettingsPage = lazy(() =>
  import("@/pages/Settings").then((m) => ({ default: m.SettingsPage }))
);
const SubscriptionDetailPage = lazy(() =>
  import("@/pages/SubscriptionDetail").then((m) => ({
    default: m.SubscriptionDetailPage,
  }))
);

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div
        className="h-8 w-8 rounded-full border-2 border-brand-500/30 border-t-brand-600 animate-spin"
        aria-label="Loading"
      />
    </div>
  );
}

export default function App() {
  useEffect(() => {
    // Best-effort service-worker registration (vite-plugin-pwa).
    (async () => {
      try {
        const mod = await import("virtual:pwa-register");
        mod.registerSW({ immediate: true });
      } catch {
        // No SW available (dev or unsupported environment).
      }
    })();
  }, []);

  return (
    <AppProvider>
      <ToastProvider>
        <HashRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route
                index
                element={
                  <Suspense fallback={<PageLoader />}>
                    <DashboardPage />
                  </Suspense>
                }
              />
              <Route
                path="subscriptions"
                element={
                  <Suspense fallback={<PageLoader />}>
                    <SubscriptionsPage />
                  </Suspense>
                }
              />
              <Route
                path="subscriptions/:id"
                element={
                  <Suspense fallback={<PageLoader />}>
                    <SubscriptionDetailPage />
                  </Suspense>
                }
              />
              <Route
                path="compare"
                element={
                  <Suspense fallback={<PageLoader />}>
                    <ComparePage />
                  </Suspense>
                }
              />
              <Route
                path="simulator"
                element={
                  <Suspense fallback={<PageLoader />}>
                    <SimulatorPage />
                  </Suspense>
                }
              />
              <Route
                path="analytics"
                element={
                  <Suspense fallback={<PageLoader />}>
                    <AnalyticsPage />
                  </Suspense>
                }
              />
              <Route
                path="alerts"
                element={
                  <Suspense fallback={<PageLoader />}>
                    <AlertsPage />
                  </Suspense>
                }
              />
              <Route
                path="settings"
                element={
                  <Suspense fallback={<PageLoader />}>
                    <SettingsPage />
                  </Suspense>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
          <Onboarding />
        </HashRouter>
      </ToastProvider>
    </AppProvider>
  );
}
