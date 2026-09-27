import React, { useState } from 'react';
import { Calendar, ReceiptText } from 'lucide-react';
import { useBadOps } from '@/context/BadOpsContext';
import { SearchInput } from '@/components/common/SearchInput';
import { formatVND } from '@/utils/formatters';

export const ShuttleReceiptsSubscreen: React.FC = () => {
  const { receipts } = useBadOps();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredReceipts = receipts.filter(
    (r) =>
      r.shuttleName.toLowerCase().includes(searchTerm.toLowerCase().trim()) ||
      r.importDate.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  return (
    <div className="space-y-3">
      <SearchInput
        value={searchTerm}
        onChange={setSearchTerm}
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

      {filteredReceipts.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-2xl border border-slate-200">
          <ReceiptText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-semibold">
            Không tìm thấy phiếu nhập phù hợp
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReceipts.map((receipt) => {
            const pieceCost = Math.round(receipt.tubePrice / 12);
            const totalAmount = receipt.totalAmount || receipt.tubeQuantity * receipt.tubePrice;

            return (
              <div
                key={receipt.id}
                className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2.5"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-sm font-extrabold text-slate-800">
                      {receipt.shuttleName}
                    </span>
                    <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5">
                      <Calendar className="w-3 h-3" />
                      <span>{receipt.importDate}</span>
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
                    <span className="text-[10px] text-slate-400 font-medium">Tiền nhập:</span>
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
        </div>
      )}
    </div>
  );
};
