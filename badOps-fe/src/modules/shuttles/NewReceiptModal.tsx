import React, { useState, useEffect } from 'react';
import { ReceiptText, Calculator, Check, Loader2 } from 'lucide-react';
import { Dialog, DialogHeader, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useBadOps } from '@/context/BadOpsContext';
import { cleanNumber, formatVND } from '@/utils/formatters';

export const NewReceiptModal: React.FC = () => {
  const { isNewReceiptModalOpen, closeNewReceiptModal, shuttles, createReceipt } = useBadOps();

  const [shuttleId, setShuttleId] = useState<number>(() => shuttles[0]?.id || 0);
  const [tubeQtyStr, setTubeQtyStr] = useState('');
  const [totalAmountStr, setTotalAmountStr] = useState('');
  const [importDate, setImportDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isNewReceiptModalOpen) {
      if (shuttles.length > 0 && (!shuttleId || !shuttles.some((s) => s.id === shuttleId))) {
        setShuttleId(shuttles[0].id);
      }
      setTubeQtyStr('');
      setTotalAmountStr('');
      setImportDate(new Date().toISOString().split('T')[0]);
      setIsSubmitting(false);
    }
  }, [isNewReceiptModalOpen, shuttles]);

  const selectedShuttle = shuttles.find((s) => s.id === shuttleId) || shuttles[0];
  const piecesPerTube = selectedShuttle?.piecesPerTube || 12;

  const tubeQtyNum = cleanNumber(tubeQtyStr);
  const totalAmountNum = cleanNumber(totalAmountStr);
  const tubePrice = tubeQtyNum > 0 ? Math.round(totalAmountNum / tubeQtyNum) : 0;
  const pieceCost = tubeQtyNum > 0 && piecesPerTube > 0 ? Math.round(totalAmountNum / (tubeQtyNum * piecesPerTube)) : 0;

  const handleAmountChange = (val: string) => {
    const raw = val.replace(/[^\d]/g, '');
    setTotalAmountStr(raw ? parseInt(raw, 10).toLocaleString('vi-VN') : '');
  };

  const handleSave = async () => {
    if (!shuttleId || !tubeQtyNum || !totalAmountNum || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await createReceipt({
        shuttleId,
        tubeQuantity: tubeQtyNum,
        totalAmount: totalAmountNum,
        importDate,
      });
    } catch {
      // Error handled by context toast
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog isOpen={isNewReceiptModalOpen} onClose={() => !isSubmitting && closeNewReceiptModal()} maxWidth="sm:max-w-[380px]">
      <DialogHeader onClose={() => !isSubmitting && closeNewReceiptModal()}>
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
            {shuttles.length === 0 ? (
              <p className="text-xs text-rose-500 font-semibold bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                Chưa có loại cầu nào. Vui lòng thêm loại cầu trước khi lập phiếu nhập!
              </p>
            ) : (
              <select
                value={shuttleId}
                onChange={(e) => setShuttleId(Number(e.target.value))}
                disabled={isSubmitting}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              >
                {shuttles.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.shuttleName} (Hiện có: {s.remainingQuantity} quả)
                  </option>
                ))}
              </select>
            )}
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
                  disabled={isSubmitting}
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
                Tổng tiền nhập <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={totalAmountStr}
                onChange={(e) => handleAmountChange(e.target.value)}
                disabled={isSubmitting}
                placeholder="Ví dụ: 1.200.000"
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              />
            </div>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-3 space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-[11px] font-medium text-emerald-800 flex items-center gap-1">
                <Calculator className="w-3.5 h-3.5" />
                Đơn giá 1 ống ({tubeQtyNum || 0} ống):
              </span>
              <span className="font-extrabold text-emerald-700">
                {tubePrice > 0 ? `${formatVND(tubePrice)}/ống` : '0đ/ống'}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs border-t border-emerald-200/50 pt-1.5">
              <span className="text-[11px] font-medium text-emerald-800">
                Giá vốn 1 quả ({piecesPerTube} quả/ống):
              </span>
              <span className="font-extrabold text-emerald-700">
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
              disabled={isSubmitting}
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
            />
          </div>
        </div>
      </DialogContent>

      <DialogFooter>
        <Button
          onClick={handleSave}
          disabled={!tubeQtyNum || !totalAmountNum || isSubmitting || shuttles.length === 0}
          className={`w-full py-2.5 text-xs flex items-center justify-center gap-1.5 ${
            tubeQtyNum && totalAmountNum && !isSubmitting && shuttles.length > 0
              ? 'bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-500/30'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Đang lưu...</span>
            </>
          ) : (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Lưu Phiếu Nhập</span>
            </>
          )}
        </Button>
      </DialogFooter>
    </Dialog>
  );
};
