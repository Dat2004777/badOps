import React, { useState, useEffect } from 'react';
import { ReceiptText, Calculator, Check, Loader2 } from 'lucide-react';
import { Dialog, DialogHeader, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useBadOps } from '@/context/BadOpsContext';
import { shuttleApi } from '@/services/shuttleApi';
import { cleanNumber, formatVND } from '@/utils/formatters';

export const NewReceiptModal: React.FC = () => {
  const { isNewReceiptModalOpen, closeNewReceiptModal, shuttles, createReceipt, refreshShuttles } = useBadOps();

  const [shuttleName, setShuttleName] = useState(() => shuttles[0]?.shuttleName || '');
  const [tubeQtyStr, setTubeQtyStr] = useState('');
  const [totalAmountStr, setTotalAmountStr] = useState('');
  const [importDate, setImportDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isNewReceiptModalOpen) {
      setShuttleName((prev) => {
        if (prev && shuttles.some((s) => s.shuttleName.toLowerCase() === prev.toLowerCase())) {
          return prev;
        }
        return shuttles[0]?.shuttleName || '';
      });
      setTubeQtyStr('');
      setTotalAmountStr('');
      setImportDate(new Date().toISOString().split('T')[0]);
      setIsSubmitting(false);
    }
  }, [isNewReceiptModalOpen, shuttles]);

  const matchedShuttle = shuttles.find(
    (s) => s.shuttleName.toLowerCase().trim() === shuttleName.toLowerCase().trim()
  );
  const piecesPerTube = matchedShuttle?.piecesPerTube || 12;

  const tubeQtyNum = cleanNumber(tubeQtyStr);
  const totalAmountNum = cleanNumber(totalAmountStr);
  const tubePrice = tubeQtyNum > 0 ? Math.round(totalAmountNum / tubeQtyNum) : 0;
  const pieceCost = tubeQtyNum > 0 && piecesPerTube > 0 ? Math.round(totalAmountNum / (tubeQtyNum * piecesPerTube)) : 0;

  const handleAmountChange = (val: string) => {
    const raw = val.replace(/[^\d]/g, '');
    setTotalAmountStr(raw ? parseInt(raw, 10).toLocaleString('vi-VN') : '');
  };

  const handleSave = async () => {
    const trimmedName = shuttleName.trim();
    if (!trimmedName || !tubeQtyNum || !totalAmountNum || isSubmitting) return;
    setIsSubmitting(true);
    try {
      let finalShuttleId = matchedShuttle?.id;
      if (!finalShuttleId) {
        const newShuttle = await shuttleApi.create(trimmedName, pieceCost || 25000);
        await refreshShuttles();
        finalShuttleId = newShuttle.id;
      }

      await createReceipt({
        shuttleId: finalShuttleId,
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
            <label className="block font-bold text-slate-700 mb-1.5 text-xs">
              Loại cầu nhập <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                list="receiptShuttlesDatalist"
                value={shuttleName}
                onChange={(e) => setShuttleName(e.target.value)}
                disabled={isSubmitting}
                placeholder="Gõ hoặc chọn loại cầu..."
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              />
              <datalist id="receiptShuttlesDatalist">
                {shuttles.map((s) => (
                  <option key={s.id} value={s.shuttleName}>
                    {s.shuttleName} (Hiện có: {s.remainingQuantity} quả)
                  </option>
                ))}
              </datalist>
            </div>
            {matchedShuttle && (
              <p className="text-[11px] text-slate-500 font-medium mt-1 ml-1 flex items-center gap-1">
                <span>Hiện có trong kho:</span>
                <span className="font-bold text-brand-700">{matchedShuttle.remainingQuantity} quả</span>
                <span className="text-slate-400">({matchedShuttle.piecesPerTube || 12} quả/ống)</span>
              </p>
            )}
            {!matchedShuttle && shuttleName.trim() && (
              <p className="text-[11px] text-amber-600 font-medium mt-1 ml-1">
                Loại cầu mới sẽ được tạo tự động khi lưu phiếu nhập
              </p>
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
                Đơn giá 1 ống:
              </span>
              <span className="font-extrabold text-emerald-700">
                {tubePrice > 0 ? `${formatVND(tubePrice)}/ống` : '0đ/ống'}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs border-t border-emerald-200/50 pt-1.5">
              <span className="text-[11px] font-medium text-emerald-800">
                Giá vốn 1 quả:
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
          disabled={!shuttleName.trim() || !tubeQtyNum || !totalAmountNum || isSubmitting}
          className={`w-full py-2.5 text-xs flex items-center justify-center gap-1.5 ${
            shuttleName.trim() && tubeQtyNum && totalAmountNum && !isSubmitting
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
