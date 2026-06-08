import { cn } from "@/utils/format";

interface SkeletonProps {
  className?: string;
  /** Number of skeleton lines/cards to render. */
  count?: number;
}

export function Skeleton({ className, count = 1 }: SkeletonProps) {
  const items = Array.from({ length: count });
  return (
    <>
      {items.map((_, i) => (
        <div
          key={i}
          className={cn(
            "rounded-xl bg-slate-200/70 dark:bg-white/5 animate-pulse",
            className
          )}
          style={{
            backgroundImage:
              "linear-gradient(90deg, transparent, rgba(255,255,255,0.06) 50%, transparent)",
            backgroundSize: "200% 100%",
          }}
        />
      ))}
    </>
  );
}

export function SkeletonStatGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="card p-5 h-[114px] animate-pulse"
          aria-hidden
        >
          <div className="h-3 w-20 rounded bg-slate-200 dark:bg-white/10" />
          <div className="mt-4 h-6 w-24 rounded bg-slate-200 dark:bg-white/10" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonCardGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card p-5 h-[220px] animate-pulse" aria-hidden>
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-slate-200 dark:bg-white/10" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-2/3 rounded bg-slate-200 dark:bg-white/10" />
              <div className="h-2 w-1/3 rounded bg-slate-200 dark:bg-white/10" />
            </div>
          </div>
          <div className="mt-5 h-16 rounded-xl bg-slate-200/60 dark:bg-white/5" />
        </div>
      ))}
    </div>
  );
}
