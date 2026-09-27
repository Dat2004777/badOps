import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 select-none",
  {
    variants: {
      variant: {
        default: "border border-transparent bg-brand-500 text-white shadow hover:bg-brand-600",
        secondary: "border border-transparent bg-slate-100 text-slate-700 hover:bg-slate-200",
        destructive: "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100",
        outline: "border border-slate-200 text-slate-700",
        brandSubtle: "border border-brand-200/80 bg-brand-50 text-brand-700",
        amberSubtle: "border border-amber-200/80 bg-amber-50 text-amber-800",
        orangeSubtle: "border border-orange-200/80 bg-orange-50 text-orange-800",
        blueSubtle: "border border-blue-200/80 bg-blue-50 text-blue-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
