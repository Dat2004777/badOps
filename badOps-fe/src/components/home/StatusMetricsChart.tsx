import React from "react";
import {
  CalendarClock,
  Sparkles,
  Activity,
  CreditCard,
  CheckCircle2,
  XCircle,
  FilterX,
} from "lucide-react";
import {
  SessionStatus,
  StatusMetricItem,
  STATUS_CONFIG,
} from "@/types/playSession";
import { cn } from "@/lib/utils";

interface StatusMetricsChartProps {
  metrics: StatusMetricItem[];
  totalSessions: number;
  selectedFilter: SessionStatus | null;
  onSelectFilter: (status: SessionStatus) => void;
}

const STATUS_ICONS: Record<SessionStatus, React.ComponentType<{ className?: string }>> = {
  UPCOMING: CalendarClock,
  READY: Sparkles,
  IN_PROGRESS: Activity,
  WAITING_PAYMENT: CreditCard,
  COMPLETED: CheckCircle2,
  CANCELLED: XCircle,
};

export const StatusMetricsChart: React.FC<StatusMetricsChartProps> = ({
  metrics,
  totalSessions,
  selectedFilter,
  onSelectFilter,
}) => {
  return (
    <section aria-label="Thống kê trạng thái" className="space-y-3">
      {/* Header bar with summary & clear filter */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Tổng quan phiên chơi
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-200/90 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            {totalSessions} buổi
          </span>
        </div>

        {selectedFilter && (
          <button
            onClick={() => onSelectFilter(selectedFilter)}
            className="flex items-center gap-1 rounded-lg bg-slate-200/80 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-300 hover:text-slate-900 transition-colors"
          >
            <FilterX className="h-3 w-3" />
            <span>Xóa lọc</span>
          </button>
        )}
      </div>

      {/* Mini Stacked Progress Bar */}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200 flex shadow-inner"
        title="Tỷ lệ phân bổ trạng thái"
      >
        {metrics.map((item) => {
          if (item.count === 0) return null;
          const config = STATUS_CONFIG[item.status];
          return (
            <div
              key={item.status}
              className={cn(
                config.barColor,
                "h-full transition-all duration-500 hover:opacity-90",
                selectedFilter === item.status && "ring-2 ring-slate-900 z-10"
              )}
              style={{ width: `${item.percentage}%` }}
              title={`${config.label}: ${item.count} (${item.percentage}%)`}
            />
          );
        })}
      </div>

      {/* 6 Rounded KPI Cards Grid */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {metrics.map((item) => {
          const config = STATUS_CONFIG[item.status];
          const Icon = STATUS_ICONS[item.status];
          const isSelected = selectedFilter === item.status;

          return (
            <button
              key={item.status}
              type="button"
              onClick={() => onSelectFilter(item.status)}
              className={cn(
                "relative flex flex-col items-center justify-between rounded-xl p-2.5 text-center transition-all duration-200",
                "bg-white border border-slate-200/90 shadow-xs hover:border-slate-300 active:scale-95",
                isSelected && [
                  "ring-2 ring-offset-1 ring-offset-slate-100 shadow-md",
                  item.status === "UPCOMING" && "ring-blue-500 bg-blue-50/50 border-blue-300",
                  item.status === "READY" && "ring-amber-500 bg-amber-50/50 border-amber-300",
                  item.status === "IN_PROGRESS" && "ring-emerald-500 bg-emerald-50/50 border-emerald-300",
                  item.status === "WAITING_PAYMENT" && "ring-purple-500 bg-purple-50/50 border-purple-300",
                  item.status === "COMPLETED" && "ring-slate-500 bg-slate-100 border-slate-400",
                  item.status === "CANCELLED" && "ring-rose-500 bg-rose-50/50 border-rose-300",
                ]
              )}
            >
              {/* Status indicator dot */}
              <div className="flex items-center justify-between w-full mb-1">
                <span className={cn("h-1.5 w-1.5 rounded-full", config.dotClass)} />
                <Icon
                  className={cn(
                    "h-3.5 w-3.5",
                    item.status === "UPCOMING" && "text-blue-600",
                    item.status === "READY" && "text-amber-600",
                    item.status === "IN_PROGRESS" && "text-emerald-600",
                    item.status === "WAITING_PAYMENT" && "text-purple-600",
                    item.status === "COMPLETED" && "text-slate-600",
                    item.status === "CANCELLED" && "text-rose-600"
                  )}
                />
              </div>

              {/* Number count */}
              <div className="text-lg font-bold tracking-tight text-slate-900">
                {item.count}
              </div>

              {/* Short Label */}
              <span className="text-[11px] font-medium text-slate-500 truncate w-full mt-0.5">
                {config.shortLabel}
              </span>

              {/* Active selection tick pill */}
              {isSelected && (
                <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-sky-600 ring-2 ring-white" />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default StatusMetricsChart;
