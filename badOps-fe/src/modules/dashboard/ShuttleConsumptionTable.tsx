import React from 'react';
import { Feather } from 'lucide-react';
import { ShuttleConsumptionItem } from '@/types';
import { formatVND } from '@/utils/formatters';
import { cn } from '@/lib/utils';

interface ShuttleConsumptionTableProps {
  items: ShuttleConsumptionItem[];
  isLoading?: boolean;
}

export const ShuttleConsumptionTable: React.FC<ShuttleConsumptionTableProps> = ({
  items,
  isLoading,
}) => {
  const totalUsed = items.reduce((sum, item) => sum + item.totalUsed, 0);
  const totalStock = items.reduce((sum, item) => sum + item.remainingQuantity, 0);
  const totalRevenue = items.reduce((sum, item) => sum + item.revenue, 0);
  const totalCost = items.reduce((sum, item) => sum + item.cost, 0);
  const totalProfit = items.reduce((sum, item) => sum + item.grossProfit, 0);

  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
            <Feather className="w-4 h-4 text-emerald-600" />
            <span>Phân tích lời / lỗ & tiêu thụ từng loại cầu</span>
          </h4>
          <p className="text-[11px] text-slate-400 font-medium">
            (Đã đánh • Doanh thu • Giá vốn • Lợi nhuận gộp)
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-xs text-slate-400">
          Đang tải dữ liệu phân tích kho cầu...
        </div>
      ) : items.length > 0 ? (
        <div className="overflow-x-auto -mx-4 px-4 pb-1">
          <table className="w-full text-left text-xs min-w-[340px]">
            <thead>
              <tr className="border-b border-slate-100 text-[10.5px] text-slate-400 font-bold uppercase tracking-wider">
                <th className="pb-2 font-bold">Loại cầu</th>
                <th className="pb-2 text-center font-bold">Đã đánh / Tồn</th>
                <th className="pb-2 text-right font-bold">Doanh thu / Vốn</th>
                <th className="pb-2 text-right font-bold">Lợi nhuận</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((row) => (
                <tr key={row.shuttleId} className="hover:bg-slate-50/80 transition">
                  {/* Loại cầu */}
                  <td className="py-2.5 pr-2">
                    <span className="font-extrabold text-slate-900 block truncate max-w-[100px]">
                      {row.shuttleName}
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      Giá bán: {formatVND(row.currentPieceSellPrice)}
                    </span>
                  </td>

                  {/* Đã đánh / Tồn kho */}
                  <td className="py-2.5 px-2 text-center">
                    <span className="font-black text-slate-800">
                      {row.totalUsed} q
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      Tồn: {row.remainingQuantity} q
                    </span>
                  </td>

                  {/* Doanh thu / Vốn */}
                  <td className="py-2.5 px-2 text-right">
                    <span className="font-bold text-slate-800 block">
                      {formatVND(row.revenue)}
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      Vốn: {formatVND(row.cost)}
                    </span>
                  </td>

                  {/* Lợi nhuận gộp */}
                  <td className="py-2.5 pl-2 text-right">
                    <span
                      className={cn(
                        "inline-block px-1.5 py-0.5 rounded text-[11px] font-black",
                        row.grossProfit > 0
                          ? "bg-emerald-50 text-emerald-700"
                          : row.grossProfit < 0
                          ? "bg-rose-50 text-rose-700"
                          : "text-slate-500 bg-slate-100"
                      )}
                    >
                      {row.grossProfit > 0 ? `+${formatVND(row.grossProfit)}` : formatVND(row.grossProfit)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>

            {/* Total Footer Row */}
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50/70 font-extrabold text-[11px]">
                <td className="py-2.5 pr-2 text-slate-700">Tổng cộng</td>
                <td className="py-2.5 px-2 text-center text-slate-900">
                  {totalUsed} q <span className="text-[10px] text-slate-400 font-normal">/ {totalStock} q</span>
                </td>
                <td className="py-2.5 px-2 text-right text-slate-900">
                  {formatVND(totalRevenue)}
                  <span className="block text-[10px] text-slate-400 font-normal">
                    {formatVND(totalCost)}
                  </span>
                </td>
                <td className="py-2.5 pl-2 text-right">
                  <span
                    className={cn(
                      "font-black text-xs",
                      totalProfit >= 0 ? "text-emerald-700" : "text-rose-600"
                    )}
                  >
                    {totalProfit >= 0 ? `+${formatVND(totalProfit)}` : formatVND(totalProfit)}
                  </span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <div className="py-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl">
          Không có dữ liệu loại cầu nào.
        </div>
      )}
    </div>
  );
};
