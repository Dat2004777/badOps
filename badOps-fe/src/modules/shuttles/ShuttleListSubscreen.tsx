import React, { useState } from 'react';
import { AlertTriangle, Feather, Trash2, Loader2 } from 'lucide-react';
import { useBadOps } from '@/context/BadOpsContext';
import { SearchInput } from '@/components/common/SearchInput';
import { Pagination } from '@/components/common/Pagination';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { formatVND } from '@/utils/formatters';

const PAGE_SIZE = 5;

export const ShuttleListSubscreen: React.FC = () => {
  const { shuttles, openShuttleModal, deleteShuttle, isLoadingShuttles } = useBadOps();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [deletingShuttle, setDeletingShuttle] = useState<{ id: number; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    setCurrentPage(1);
  };

  // Ngưỡng cảnh báo: 24 quả
  const lowStockShuttles = shuttles.filter((s) => s.remainingQuantity <= 24);

  const filteredShuttles = shuttles.filter((s) =>
    s.shuttleName.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  const totalPages = Math.ceil(filteredShuttles.length / PAGE_SIZE) || 1;
  const paginatedShuttles = filteredShuttles.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleConfirmDelete = async () => {
    if (!deletingShuttle || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteShuttle(deletingShuttle.id);
      setDeletingShuttle(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {lowStockShuttles.length > 0 && (
        <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-200/90 rounded-2xl p-3.5 shadow-sm space-y-2.5 transition-all">
          <div className="flex items-center gap-2.5">
            <div>
              <h4 className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                Cảnh Báo Tồn Kho Cầu
              </h4>
              <p className="text-[11px] text-amber-800/90 font-medium">
                Có {lowStockShuttles.length} loại cầu đang ở mức báo động (≤ 24 quả)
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
                <div className="flex items-center gap-1.5">
                  <span
                    className={`font-bold ${
                      s.remainingQuantity === 0
                        ? 'text-rose-600 bg-rose-50 border border-rose-200/60'
                        : 'text-amber-700 bg-amber-100/90'
                    } px-2 py-0.5 rounded-md text-[11px]`}
                  >
                    {s.remainingQuantity === 0
                      ? 'Đã hết'
                      : `Còn ${s.remainingQuantity} quả`}
                  </span>
                  {s.remainingQuantity === 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeletingShuttle({ id: s.id, name: s.shuttleName });
                      }}
                      title="Xóa loại cầu này"
                      className="p-1 rounded-md text-rose-500 hover:text-rose-700 hover:bg-rose-100 active:scale-90 transition-all flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal for Out-of-Stock Shuttle */}
      {deletingShuttle && (
        <Dialog
          isOpen={true}
          onClose={() => !isDeleting && setDeletingShuttle(null)}
          maxWidth="sm:max-w-[340px]"
          className="p-3 bg-white"
        >
          <div className="space-y-3 bg-rose-50/90 border border-rose-200 rounded-2xl p-3">
            <div className="flex items-start gap-2.5 text-rose-700">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold text-rose-900 leading-snug">
                  Xác nhận xóa loại cầu?
                </p>
                <p className="text-[11px] text-rose-700/90 mt-0.5 leading-snug">
                  Bạn có chắc muốn xóa &quot;{deletingShuttle.name}&quot;?
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeletingShuttle(null)}
                disabled={isDeleting}
                className="py-1.5"
              >
                Hủy
              </Button>
              <Button
                variant="destructiveSolid"
                size="sm"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="py-1.5"
              >
                {isDeleting ? 'Đang xóa...' : 'Xác nhận xóa'}
              </Button>
            </div>
          </div>
        </Dialog>
      )}

      <SearchInput
        value={searchTerm}
        onChange={handleSearchChange}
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

        {isLoadingShuttles && filteredShuttles.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-slate-200 flex flex-col items-center justify-center">
            <Loader2 className="w-8 h-8 text-brand-600 animate-spin mb-2" />
            <p className="text-xs text-slate-500 font-semibold">
              Đang tải danh sách loại cầu...
            </p>
          </div>
        ) : filteredShuttles.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-slate-200">
            <Feather className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500 font-semibold">
              Chưa có loại cầu nào trong hệ thống
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
                Bấm nút <span className="font-bold text-brand-600">+</span> góc phải trên cùng để thêm loại cầu mới
              </p>
          </div>
        ) : (
          <div className="space-y-2">
            {paginatedShuttles.map((shuttle) => {
              const profit =
                shuttle.pieceSellPrice && shuttle.pieceCostPrice
                  ? shuttle.pieceSellPrice - shuttle.pieceCostPrice
                  : 0;
              const profitText =
                profit > 0 ? `+${formatVND(profit)}/quả` : profit < 0 ? `${formatVND(profit)}/quả` : '-';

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
                          ? `${formatVND(shuttle.pieceCostPrice)}/quả`
                          : '-'}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-slate-400 text-[10px]">Bán ra:</span>
                      <span className="font-bold text-brand-600">
                        {shuttle.pieceSellPrice
                          ? `${formatVND(shuttle.pieceSellPrice)}/quả`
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

            {/* Pagination: 5 shuttles / page */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              totalItems={filteredShuttles.length}
              pageSize={PAGE_SIZE}
              itemName="loại cầu"
            />
          </div>
        )}
      </div>
    </div>
  );
};
