import React from "react";
import { Layers, Package, Users, DollarSign } from "lucide-react";
import { formatVND } from "../../lib/utils";

interface StatsHeaderProps {
  totalCourts: number;
  activeCourts: number;
  totalShuttleStock: number;
  totalShuttleCostValue: number;
  totalMembers: number;
}

export const StatsHeader: React.FC<StatsHeaderProps> = ({
  totalCourts,
  activeCourts,
  totalShuttleStock,
  totalShuttleCostValue,
  totalMembers,
}) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* Courts Stat */}
      <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xs text-slate-400 block font-medium">Sân hoạt động</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-slate-100">{activeCourts}</span>
            <span className="text-xs text-slate-500">/ {totalCourts} sân</span>
          </div>
        </div>
      </div>

      {/* Shuttle Stock Stat */}
      <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
          <Package className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xs text-slate-400 block font-medium">Cầu tồn kho</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-slate-100">{totalShuttleStock}</span>
            <span className="text-xs text-slate-500">quả</span>
          </div>
        </div>
      </div>

      {/* Inventory Value */}
      <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
          <DollarSign className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xs text-slate-400 block font-medium">Giá trị tồn kho (Vốn)</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-base sm:text-lg font-bold text-slate-100">
              {formatVND(totalShuttleCostValue)}
            </span>
          </div>
        </div>
      </div>

      {/* Members Stat */}
      <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xs text-slate-400 block font-medium">Tổng thành viên</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-slate-100">{totalMembers}</span>
            <span className="text-xs text-slate-500">người</span>
          </div>
        </div>
      </div>
    </div>
  );
};
