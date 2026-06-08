import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/format";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
  as?: "div" | "section" | "article";
  children?: ReactNode;
}

const paddings = {
  none: "",
  sm: "p-3",
  md: "p-5",
  lg: "p-7",
};

export function Card({
  hover,
  padding = "md",
  as: Tag = "div",
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <Tag
      {...rest}
      className={cn("card", hover && "card-hover", paddings[padding], className)}
    >
      {children}
    </Tag>
  );
}
