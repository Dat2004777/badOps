import React from "react";
import { cn } from "../../lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "success" | "danger" | "warning" | "info" | "neutral";
  size?: "sm" | "md";
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "neutral",
  size = "sm",
  className,
  ...props
}) => {
  const variantStyles = {
    success: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    danger: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    warning: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    info: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    neutral: "bg-slate-800 text-slate-300 border-slate-700",
  };

  const sizeStyles = {
    sm: "text-xs px-2 py-0.5 rounded-full font-medium border",
    md: "text-sm px-2.5 py-1 rounded-full font-medium border",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 transition-colors",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      <span className={cn(
        "w-1.5 h-1.5 rounded-full",
        variant === "success" && "bg-emerald-400 animate-pulse",
        variant === "danger" && "bg-rose-400",
        variant === "warning" && "bg-amber-400",
        variant === "info" && "bg-sky-400",
        variant === "neutral" && "bg-slate-400"
      )} />
      {children}
    </span>
  );
};
