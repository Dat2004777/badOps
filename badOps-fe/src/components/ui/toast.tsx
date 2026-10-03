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
        "fixed top-5 left-4 right-4 max-w-md mx-auto z-[9999] flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border backdrop-blur-md transition-all duration-300 animate-in fade-in slide-in-from-top-4 pointer-events-auto",
        type === "success" && "bg-slate-900/95 text-white border-slate-700 shadow-slate-900/40",
        type === "error" && "bg-rose-950/95 text-white border-rose-800 shadow-rose-950/50",
        type === "info" && "bg-slate-900/95 text-white border-slate-700 shadow-slate-900/40"
      )}
    >
      {type === "success" && <CheckCircle2 className="w-5 h-5 text-brand-400 shrink-0" />}
      {type === "error" && <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />}
      {type === "info" && <Info className="w-5 h-5 text-sky-400 shrink-0" />}
      <span className="text-xs font-semibold leading-tight">{message}</span>
    </div>
  )
}
