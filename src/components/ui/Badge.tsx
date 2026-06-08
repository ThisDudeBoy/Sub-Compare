import type { ReactNode } from "react";
import { cn } from "@/utils/format";

interface BadgeProps {
  children: ReactNode;
  color?: string;
  className?: string;
}

export function Badge({ children, color, className }: BadgeProps) {
  if (color) {
    return (
      <span
        className={cn("badge", className)}
        style={{
          color,
          borderColor: `${color}40`,
          backgroundColor: `${color}1A`,
        }}
      >
        {children}
      </span>
    );
  }
  return (
    <span
      className={cn(
        "badge border-slate-200 bg-slate-50 text-slate-700",
        "dark:border-white/10 dark:bg-white/5 dark:text-slate-300",
        className
      )}
    >
      {children}
    </span>
  );
}
