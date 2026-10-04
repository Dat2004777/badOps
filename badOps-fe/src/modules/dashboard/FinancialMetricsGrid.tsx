import React from 'react';
import { DollarSign, Feather, CheckCircle2, TrendingUp } from 'lucide-react';
import { FinancialSummaryData } from '@/types';
import { formatVND } from '@/utils/formatters';
import { cn } from '@/lib/utils';

interface FinancialMetricsGridProps {
  financial?: FinancialSummaryData;
  isLoading?: boolean;
}

export const FinancialMetricsGrid: React.FC<FinancialMetricsGridProps> = ({
  financial,
  isLoading,
}) => {
  const totalCompletedCost = financial?.totalCompletedCost ?? 0;
  const totalShuttleRevenue = financial?.totalShuttleRevenue ?? 0;
  const grossShuttleProfit = financial?.grossShuttleProfit ?? 0;
  const totalShuttleCost = financial?.totalShuttleCost ?? 0;
  const completedSessionsCount = financial?.completedSessionsCount ?? 0;
  const totalPiecesUsed = financial?.totalPiecesUsed ?? 0;

  const profitMargin =
    totalShuttleRevenue > 0
      ? Math.round((grossShuttleProfit / totalShuttleRevenue) * 100)
      : 0;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
          <DollarSign className="w-4 h-4 text-emerald-600" />
          <span>Chỉ số tài chính & Dòng tiền</span>
        </h4>
        <span className="text-[10px] font-semibold text-slate-400">
          (Theo bộ lọc thời gian)
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {/* Metric 1: Tổng tiền các buổi chơi COMPLETED */}
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-emerald-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500">Tiền buổi chơi chốt</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-base font-black text-slate-900 tracking-tight">
              {isLoading ? '...' : formatVND(totalCompletedCost)}
            </div>
            <p className="text-[10.5px] text-slate-400 font-medium mt-0.5">
              {completedSessionsCount} buổi COMPLETED
            </p>
          </div>
        </div>

        {/* Metric 2: Tổng thu bán cầu */}
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-teal-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500">Tổng thu tiền cầu</span>
            <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
              <Feather className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-base font-black text-teal-800 tracking-tight">
              {isLoading ? '...' : formatVND(totalShuttleRevenue)}
            </div>
            <p className="text-[10.5px] text-slate-400 font-medium mt-0.5">
              {totalPiecesUsed} quả đã tiêu thụ
            </p>
          </div>
        </div>

        {/* Metric 3: Lãi gộp chênh lệch tiền cầu (Span 2 cols) */}
        <div className="col-span-2 bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 rounded-2xl p-3.5 border border-emerald-200 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                Lãi gộp từ chênh lệch tiền cầu
              </span>
              <p className="text-[11px] text-emerald-800/80 font-medium">
                (Doanh thu bán cầu - Giá vốn nhập cầu)
              </p>
            </div>
            <span
              className={cn(
                "px-2 py-0.5 rounded-md text-[11px] font-black border",
                grossShuttleProfit >= 0
                  ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                  : "bg-rose-100 text-rose-800 border-rose-300"
              )}
            >
              {profitMargin >= 0 ? `+${profitMargin}%` : `${profitMargin}%`} margin
            </span>
          </div>

          <div className="mt-2.5 flex items-baseline justify-between flex-wrap gap-2">
            <div className="text-xl font-black text-emerald-900 tracking-tight">
              {isLoading ? '...' : formatVND(grossShuttleProfit)}
            </div>
            <div className="text-[11px] font-semibold text-slate-500">
              Vốn cầu đã chi:{' '}
              <span className="font-bold text-slate-700">{formatVND(totalShuttleCost)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
