import React, { useState } from 'react';
import { AlertTriangle, Feather } from 'lucide-react';
import { useBadOps } from '@/context/BadOpsContext';
import { SearchInput } from '@/components/common/SearchInput';

export const ShuttleListSubscreen: React.FC = () => {
  const { shuttles, openShuttleModal } = useBadOps();
  const [searchTerm, setSearchTerm] = useState('');

  const lowStockShuttles = shuttles.filter((s) => s.remainingQuantity <= 4);

  const filteredShuttles = shuttles.filter((s) =>
    s.shuttleName.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  return (
    <div className="space-y-4">
      {lowStockShuttles.length > 0 && (
        <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-200/90 rounded-2xl p-3.5 shadow-sm space-y-2.5 transition-all">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-amber-500 text-white flex items-center justify-center text-xs shrink-0 shadow-sm shadow-amber-500/30">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                Cảnh Báo Tồn Kho Cầu
              </h4>
              <p className="text-[11px] text-amber-800/90 font-medium">
                Có {lowStockShuttles.length} loại cầu đang ở mức báo động
              </p>
            </div>
          </div>

          <div className="bg-white/80 rounded-xl p-2.5 border border-amber-200/70 space-y-1.5">
            {lowStockShuttles.map((s, idx) => (
              <div
                key={s.id}
                className={`flex justify-between items-center ${
                  idx > 0 ? 'pt-1.5 border-t border-amber-100' : ''
                }`}
              >
                <span className="font-semibold text-slate-800 flex items-center gap-1.5 text-xs">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      s.remainingQuantity === 0 ? 'bg-rose-500' : 'bg-amber-500'
                    }`}
                  />
                  {s.shuttleName}
                </span>
                <span
                  className={`font-bold ${
                    s.remainingQuantity === 0
                      ? 'text-rose-600 bg-rose-50'
                      : 'text-amber-700 bg-amber-100/90'
                  } px-2 py-0.5 rounded-md text-[11px]`}
                >
                  {s.remainingQuantity === 0
                    ? 'Đã hết (0 quả)'
                    : `Còn ${s.remainingQuantity} quả`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <SearchInput
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Tìm kiếm loại cầu..."
      />

      <div className="space-y-2">
        <div className="flex justify-between items-center mb-1">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Danh sách loại cầu
          </h4>
          <span className="text-[11px] text-slate-400 font-medium">
            {filteredShuttles.length} loại cầu
          </span>
        </div>

        {filteredShuttles.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-slate-200">
            <Feather className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500 font-semibold">
              Không tìm thấy loại cầu phù hợp
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredShuttles.map((shuttle) => {
              const profit =
                shuttle.pieceSellPrice && shuttle.pieceCostPrice
                  ? shuttle.pieceSellPrice - shuttle.pieceCostPrice
                  : 0;
              const profitText =
                profit > 0 ? `+${(profit / 1000).toFixed(0)}.000/quả` : '-';

              return (
                <div
                  key={shuttle.id}
                  onClick={() => openShuttleModal(shuttle.id)}
                  className="cursor-pointer bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-400 hover:bg-slate-50/70 active:scale-[0.99] transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800">
                      {shuttle.shuttleName}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        shuttle.remainingQuantity === 0
                          ? 'text-rose-600 bg-rose-50'
                          : 'text-slate-600 bg-slate-100'
                      } px-2.5 py-0.5 rounded-lg`}
                    >
                      {shuttle.remainingQuantity} quả
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 mt-2.5 pt-2 border-t border-slate-100 text-xs">
                    <div className="flex flex-col">
                      <span className="text-slate-400 text-[10px]">Thu vào:</span>
                      <span className="font-bold text-slate-700">
                        {shuttle.pieceCostPrice
                          ? `${(shuttle.pieceCostPrice / 1000).toFixed(0)}.000/quả`
                          : '-'}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-slate-400 text-[10px]">Bán ra:</span>
                      <span className="font-bold text-brand-600">
                        {shuttle.pieceSellPrice
                          ? `${(shuttle.pieceSellPrice / 1000).toFixed(0)}.000/quả`
                          : '-'}
                      </span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-slate-400 text-[10px]">Lãi / quả:</span>
                      <span className="font-bold text-emerald-600">{profitText}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
