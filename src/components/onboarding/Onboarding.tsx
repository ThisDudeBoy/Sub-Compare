import { Check, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { buildDemoData } from "@/data/demo";

export function Onboarding() {
  const { t, settings, setSettings, setSubscriptions, subscriptions } = useApp();
  const toast = useToast();

  if (settings.onboardingCompleted || subscriptions.length > 0) return null;

  const finish = (loadDemo: boolean) => {
    if (loadDemo) {
      setSubscriptions(buildDemoData());
      toast.success(t("toast.demoLoaded"));
    }
    setSettings((s) => ({ ...s, onboardingCompleted: true }));
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in" />
      <div className="relative w-full max-w-lg card overflow-hidden animate-scale-in p-7">
        <div className="absolute -top-20 -right-20 h-48 w-48 rounded-full bg-brand-400/30 blur-3xl" />
        <div className="relative">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-glow">
            <Sparkles className="h-6 w-6" />
          </span>
          <h2 className="mt-5 text-xl font-bold tracking-tight">
            {t("onboarding.title")}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t("onboarding.subtitle")}
          </p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {[
              t("onboarding.feature1"),
              t("onboarding.feature2"),
              t("onboarding.feature3"),
            ].map((f) => (
              <li key={f} className="flex items-start gap-2">
                <span className="mt-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                  <Check className="h-3 w-3" />
                </span>
                <span className="text-slate-700 dark:text-slate-300">{f}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col sm:flex-row gap-2">
            <Button onClick={() => finish(true)} fullWidth>
              <Sparkles className="h-4 w-4" />
              {t("onboarding.demo")}
            </Button>
            <Button variant="secondary" onClick={() => finish(false)} fullWidth>
              {t("onboarding.cta")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
