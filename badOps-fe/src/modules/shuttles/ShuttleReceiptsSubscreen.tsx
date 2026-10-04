import React, { useState } from 'react';
import { Calendar, ReceiptText, Loader2 } from 'lucide-react';
import { useBadOps } from '@/context/BadOpsContext';
import { SearchInput } from '@/components/common/SearchInput';
import { Pagination } from '@/components/common/Pagination';
import { formatVND, formatDateOnly } from '@/utils/formatters';
import { ShuttleReceipt } from '@/types';

const PAGE_SIZE = 5;

export const ShuttleReceiptsSubscreen: React.FC = () => {
  const { receipts, shuttles, isLoadingReceipts } = useBadOps();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    setCurrentPage(1);
  };

  const getShuttleName = (receipt: ShuttleReceipt) => {
    if (receipt.shuttleName) return receipt.shuttleName;
    const found = shuttles.find((s) => s.id === receipt.shuttleId);
    return found ? found.shuttleName : `Cầu #${receipt.shuttleId}`;
  };

  const filteredReceipts = receipts.filter((r) => {
    const term = searchTerm.toLowerCase().trim();
    const nameMatch = getShuttleName(r).toLowerCase().includes(term);
    const dateFormatted = formatDateOnly(r.importDate).toLowerCase();
    const rawDate = (r.importDate || '').toLowerCase();
    return nameMatch || dateFormatted.includes(term) || rawDate.includes(term);
  });

  const totalPages = Math.ceil(filteredReceipts.length / PAGE_SIZE) || 1;
  const paginatedReceipts = filteredReceipts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="space-y-3">
      <SearchInput
        value={searchTerm}
        onChange={handleSearchChange}
        placeholder="Tìm theo loại cầu, ngày..."
      />

      <div className="flex justify-between items-center pt-1 mb-1">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Lịch sử nhập cầu
        </h4>
        <span className="text-[11px] text-slate-400 font-medium">
          {filteredReceipts.length} phiếu
        </span>
      </div>

      {isLoadingReceipts && filteredReceipts.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-2xl border border-slate-200 flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 text-brand-600 animate-spin mb-2" />
          <p className="text-xs text-slate-500 font-semibold">
            Đang tải danh sách phiếu nhập...
          </p>
        </div>
      ) : filteredReceipts.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-2xl border border-slate-200">
          <ReceiptText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-semibold">
            {searchTerm.trim() ? 'Không tìm thấy phiếu nhập phù hợp' : 'Chưa có phiếu nhập cầu nào'}
          </p>
          {!searchTerm.trim() && (
            <p className="text-[11px] text-slate-400 mt-1">
              Bấm nút <span className="font-bold text-brand-600">+</span> góc phải trên cùng để lập phiếu nhập
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {paginatedReceipts.map((receipt) => {
            const matchedShuttle = shuttles.find((s) => s.id === receipt.shuttleId);
            const pieces = matchedShuttle?.piecesPerTube || 12;
            const pieceCost = receipt.pieceCost || (receipt.tubePrice && pieces ? Math.round(receipt.tubePrice / pieces) : 0);
            const totalAmount = receipt.totalAmount || receipt.tubeQuantity * receipt.tubePrice;

            return (
              <div
                key={receipt.id}
                className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2.5 hover:border-slate-300 transition"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-sm font-extrabold text-slate-800">
                      {getShuttleName(receipt)}
                    </span>
                    <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDateOnly(receipt.importDate)}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block font-medium">Tổng tiền</span>
                    <span className="text-sm font-black text-brand-700">
                      {formatVND(totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-slate-50/80 p-2.5 rounded-xl border border-slate-100 text-xs">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-medium">Số ống:</span>
                    <span className="font-bold text-slate-800">{receipt.tubeQuantity} ống</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-medium">Đơn giá ống:</span>
                    <span className="font-bold text-slate-700">{formatVND(receipt.tubePrice)}</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] text-slate-400 font-medium">Giá vốn:</span>
                    <span className="font-bold text-emerald-700">{formatVND(pieceCost)}/quả</span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Pagination: 5 receipts / page */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredReceipts.length}
            pageSize={PAGE_SIZE}
            itemName="phiếu nhập"
          />
        </div>
      )}
    </div>
  );
};
