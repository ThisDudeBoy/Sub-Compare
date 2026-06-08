import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from "lucide-react";

export type ToastVariant = "success" | "error" | "info" | "warning";

export interface Toast {
  id: string;
  variant: ToastVariant;
  message: string;
  timeout?: number;
}

interface ToastContextValue {
  toast: (input: Omit<Toast, "id">) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
  warn: (message: string) => void;
}

const ToastCtx = createContext<ToastContextValue | null>(null);

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const STYLES: Record<ToastVariant, string> = {
  success:
    "border-emerald-300/60 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200",
  error:
    "border-red-300/60 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200",
  warning:
    "border-amber-300/60 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200",
  info: "border-blue-300/60 bg-blue-50 text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-200",
};

let counter = 0;
const nextId = () => `t_${Date.now().toString(36)}_${counter++}`;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback((input: Omit<Toast, "id">) => {
    const id = nextId();
    const next: Toast = { id, timeout: 4000, ...input };
    setToasts((prev) => [...prev, next]);
    if (next.timeout && next.timeout > 0) {
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, next.timeout);
    }
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({
      toast: push,
      success: (m) => push({ variant: "success", message: m }),
      error: (m) => push({ variant: "error", message: m, timeout: 6000 }),
      info: (m) => push({ variant: "info", message: m }),
      warn: (m) => push({ variant: "warning", message: m }),
    }),
    [push]
  );

  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div
        className="fixed bottom-4 right-4 z-[100] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2"
        role="region"
        aria-live="polite"
      >
        {toasts.map((t) => {
          const Icon = ICONS[t.variant];
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3 shadow-card animate-fade-in ${STYLES[t.variant]}`}
            >
              <Icon className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <p className="flex-1 text-sm leading-snug">{t.message}</p>
              <button
                type="button"
                onClick={() => remove(t.id)}
                className="rounded p-0.5 opacity-70 hover:opacity-100"
                aria-label="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

export function useToastEvents() {
  const t = useToast();
  // Listen to a global window event so anything can dispatch toasts
  // without needing the provider directly.
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ variant: ToastVariant; message: string }>)
        .detail;
      if (detail?.message) t.toast(detail);
    };
    window.addEventListener("sc:toast", handler);
    return () => window.removeEventListener("sc:toast", handler);
  }, [t]);
}

export const dispatchToast = (variant: ToastVariant, message: string) => {
  window.dispatchEvent(
    new CustomEvent("sc:toast", { detail: { variant, message } })
  );
};
