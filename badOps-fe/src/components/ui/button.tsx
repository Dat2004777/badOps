import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-xs font-bold transition active:scale-95 disabled:pointer-events-none disabled:opacity-50 select-none",
  {
    variants: {
      variant: {
        default: "bg-brand-600 text-white hover:bg-brand-700 shadow-sm shadow-brand-500/20",
        destructive: "bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200",
        destructiveSolid: "bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-500/20",
        outline: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
        secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200",
        ghost: "hover:bg-slate-100 text-slate-600",
        link: "text-brand-600 underline-offset-4 hover:underline",
        subtle: "bg-brand-50 text-brand-700 hover:bg-brand-100 border border-brand-200/60",
        warning: "bg-amber-600 text-white hover:bg-amber-700 shadow-sm",
        disabled: "bg-slate-200 text-slate-400 cursor-not-allowed",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-2.5 text-[11px]",
        lg: "h-11 px-6 text-sm",
        icon: "h-8 w-8 rounded-lg",
        iconSm: "h-6 w-6 rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
