import React from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { TimeRangeFilter } from '@/types';
import { formatPeriodLabel, isCurrentPeriod } from './dashboardUtils';
import { cn } from '@/lib/utils';

interface TimeFilterControlProps {
  filter: TimeRangeFilter;
  onFilterChange: (f: TimeRangeFilter) => void;
  targetDate: Date;
  onNavigate: (dir: 'prev' | 'next') => void;
  onResetToCurrent: () => void;
}

const FILTER_OPTIONS: Array<{ id: TimeRangeFilter; label: string }> = [
  { id: 'day', label: 'Ngày' },
  { id: 'week', label: 'Tuần' },
  { id: 'month', label: 'Tháng' },
  { id: 'year', label: 'Năm' },
  { id: 'all', label: 'Tổng' },
];

export const TimeFilterControl: React.FC<TimeFilterControlProps> = ({
  filter,
  onFilterChange,
  targetDate,
  onNavigate,
  onResetToCurrent,
}) => {
  const isCurrent = isCurrentPeriod(targetDate, filter);
  const periodLabel = formatPeriodLabel(targetDate, filter);

  return (
    <div className="bg-white rounded-2xl p-3 border border-slate-200/90 shadow-sm space-y-2.5">
      {/* 5-Option Segmented Control Tabs */}
      <div className="grid grid-cols-5 gap-1 bg-slate-100/90 p-1 rounded-xl">
        {FILTER_OPTIONS.map((opt) => {
          const isActive = filter === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => onFilterChange(opt.id)}
              className={cn(
                "py-1.5 rounded-lg text-xs font-bold transition-all text-center active:scale-95",
                isActive
                  ? "bg-white text-emerald-950 shadow-sm font-extrabold ring-1 ring-slate-200/60"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/50"
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Date Navigation Bar (hidden when 'all') */}
      {filter !== 'all' ? (
        <div className="flex items-center justify-between gap-1.5 pt-0.5">
          <button
            onClick={() => onNavigate('prev')}
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 hover:bg-slate-200 active:scale-90 text-slate-700 transition shrink-0"
            title="Kỳ trước"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          </button>

          <div className="flex items-center justify-center gap-1.5 min-w-0 flex-1 text-center">
            <span className="text-xs font-black text-slate-800 truncate tracking-tight">
              {periodLabel}
            </span>
            {!isCurrent && (
              <button
                onClick={onResetToCurrent}
                className="shrink-0 p-1 rounded-md text-emerald-700 bg-emerald-50 hover:bg-emerald-100 active:scale-90 transition"
                title="Về hiện tại"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            onClick={() => onNavigate('next')}
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 hover:bg-slate-200 active:scale-90 text-slate-700 transition shrink-0"
            title="Kỳ sau"
          >
            <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      ) : (
        <div className="text-center py-1">
          <p className="text-xs font-bold text-slate-600">
            📊 Lũy kế toàn thời gian từ trước đến nay
          </p>
        </div>
      )}
    </div>
  );
};
