import React, { useState, useEffect } from 'react';
import { ReceiptText, Calculator, Check } from 'lucide-react';
import { Dialog, DialogHeader, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useBadOps } from '@/context/BadOpsContext';
import { cleanNumber, formatVND } from '@/utils/formatters';

export const NewReceiptModal: React.FC = () => {
  const { isNewReceiptModalOpen, closeNewReceiptModal, shuttles, createReceipt } = useBadOps();

  const [shuttleId, setShuttleId] = useState<number>(() => shuttles[0]?.id || 1);
  const [tubeQtyStr, setTubeQtyStr] = useState('');
  const [tubePriceStr, setTubePriceStr] = useState('');
  const [importDate, setImportDate] = useState(() => new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (isNewReceiptModalOpen) {
      if (shuttles.length > 0) setShuttleId(shuttles[0].id);
      setTubeQtyStr('');
      setTubePriceStr('');
      setImportDate(new Date().toISOString().split('T')[0]);
    }
  }, [isNewReceiptModalOpen, shuttles]);

  const tubeQtyNum = cleanNumber(tubeQtyStr);
  const tubePriceNum = cleanNumber(tubePriceStr);
  const pieceCost = tubePriceNum > 0 ? Math.round(tubePriceNum / 12) : 0;

  const handlePriceChange = (val: string) => {
    const raw = val.replace(/[^\d]/g, '');
    setTubePriceStr(raw ? parseInt(raw, 10).toLocaleString('vi-VN') : '');
  };

  const handleSave = () => {
    if (!tubeQtyNum || !tubePriceNum) return;
    createReceipt({
      shuttleId,
      tubeQuantity: tubeQtyNum,
      tubePrice: tubePriceNum,
      importDate,
    });
  };

  return (
    <Dialog isOpen={isNewReceiptModalOpen} onClose={closeNewReceiptModal} maxWidth="sm:max-w-[380px]">
      <DialogHeader onClose={closeNewReceiptModal}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center text-sm font-bold">
            <ReceiptText className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 text-sm">Phiếu Nhập Cầu</h3>
            <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full inline-block mt-0.5">
              Chi tiết lô nhập
            </span>
          </div>
        </div>
      </DialogHeader>

      <DialogContent>
        <div className="space-y-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Loại cầu nhập <span className="text-rose-500">*</span>
            </label>
            <select
              value={shuttleId}
              onChange={(e) => setShuttleId(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
            >
              {shuttles.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shuttleName}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Số ống <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  inputMode="numeric"
                  value={tubeQtyStr}
                  onChange={(e) => setTubeQtyStr(e.target.value)}
                  placeholder="Ví dụ: 5"
                  className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl pl-3 pr-10 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                />
                <span className="absolute right-3 text-[11px] font-bold text-slate-400 pointer-events-none select-none">
                  ống
                </span>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Tiền nhập <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={tubePriceStr}
                onChange={(e) => handlePriceChange(e.target.value)}
                placeholder="Ví dụ: 240.000"
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              />
            </div>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-3">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-medium text-emerald-800 flex items-center gap-1">
                <Calculator className="w-3.5 h-3.5" />
                Giá vốn 1 quả:
              </span>
              <span className="font-extrabold text-xs text-emerald-700">
                {pieceCost > 0 ? `${formatVND(pieceCost)}/quả` : '0đ/quả'}
              </span>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Ngày nhập <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              value={importDate}
              onChange={(e) => setImportDate(e.target.value)}
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
            />
          </div>
        </div>
      </DialogContent>

      <DialogFooter>
        <Button
          onClick={handleSave}
          disabled={!tubeQtyNum || !tubePriceNum}
          className="w-full py-2.5 text-xs flex items-center justify-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-500/30"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Lưu Phiếu Nhập</span>
        </Button>
      </DialogFooter>
    </Dialog>
  );
};
