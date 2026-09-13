import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  icon,
  className,
  disabled,
  ...props
}) => {
  const variantStyles = {
    primary:
      "bg-emerald-600 hover:bg-emerald-500 text-white font-medium shadow-sm shadow-emerald-950 hover:shadow-emerald-900/50 active:scale-[0.98]",
    secondary:
      "bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 active:scale-[0.98]",
    danger:
      "bg-rose-600/90 hover:bg-rose-600 text-white shadow-sm shadow-rose-950 hover:shadow-rose-900/50 active:scale-[0.98]",
    ghost:
      "hover:bg-slate-800/80 text-slate-300 hover:text-slate-100",
    outline:
      "border border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white",
  };

  const sizeStyles = {
    sm: "text-xs px-2.5 py-1.5 rounded-lg gap-1.5",
    md: "text-sm px-4 py-2 rounded-xl gap-2",
    lg: "text-base px-5 py-2.5 rounded-xl gap-2.5",
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex items-center justify-center transition-all cursor-pointer font-medium disabled:opacity-50 disabled:cursor-not-allowed select-none",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        icon && <span className="inline-flex">{icon}</span>
      )}
      {children}
    </button>
  );
};
