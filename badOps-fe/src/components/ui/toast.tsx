import { CheckCircle2, AlertCircle, Info } from "lucide-react"
import { cn } from "@/lib/utils"

export type ToastType = "success" | "error" | "info"

interface ToastProps {
  message: string | null
  type?: ToastType
  isVisible: boolean
}

export function Toast({ message, type = "success", isVisible }: ToastProps) {
  if (!isVisible || !message) return null

  return (
    <div
      className={cn(
        "absolute top-20 left-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border backdrop-blur-md transition-all duration-300 animate-in fade-in slide-in-from-top-4",
        type === "success" && "bg-slate-900/95 text-white border-slate-700",
        type === "error" && "bg-rose-950/95 text-white border-rose-800",
        type === "info" && "bg-slate-900/95 text-white border-slate-700"
      )}
    >
      {type === "success" && <CheckCircle2 className="w-5 h-5 text-brand-400 shrink-0" />}
      {type === "error" && <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />}
      {type === "info" && <Info className="w-5 h-5 text-sky-400 shrink-0" />}
      <span className="text-xs font-semibold leading-tight">{message}</span>
    </div>
  )
}
