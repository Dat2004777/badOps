import React, { useState, useEffect, useMemo } from 'react';
import {
  ClipboardCheck,
  AlertTriangle,
  Loader2,
  Check,
} from 'lucide-react';
import { useBadOps } from '@/context/BadOpsContext';
import { Dialog, DialogHeader, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const StockAuditModal: React.FC = () => {
  const {
    shuttles,
    isStockAuditModalOpen,
    closeStockAuditModal,
    createAudit,
  } = useBadOps();

  const activeShuttles = useMemo(
    () => shuttles.filter((s) => s.status !== 'STOPPED'),
    [shuttles]
  );

  const [shuttleName, setShuttleName] = useState<string>(() => {
    return activeShuttles[0]?.shuttleName || '';
  });
  const [adjustmentType, setAdjustmentType] = useState<'INCREASE' | 'DECREASE'>('INCREASE');
  const [quantity, setQuantity] = useState<string>('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync default state ONLY when modal opens
  useEffect(() => {
    if (isStockAuditModalOpen) {
      setShuttleName((prev) => {
        if (prev && activeShuttles.some((s) => s.shuttleName.toLowerCase().trim() === prev.toLowerCase().trim())) {
          return prev;
        }
        return activeShuttles[0]?.shuttleName || '';
      });
      setAdjustmentType('INCREASE');
      setQuantity('');
      setError(null);
      setShowConfirm(false);
      setIsSubmitting(false);
    }
  }, [isStockAuditModalOpen, activeShuttles]);

  const matchedShuttle = activeShuttles.find(
    (s) => s.shuttleName.toLowerCase().trim() === shuttleName.toLowerCase().trim()
  );
  const currentStock = matchedShuttle?.remainingQuantity || 0;
  const piecesPerTube = matchedShuttle?.piecesPerTube || 12;
  const currentTubes = (currentStock / piecesPerTube).toFixed(1).replace('.0', '');

  const numQuantity = parseInt(quantity, 10) || 0;

  // Calculate projected new stock
  const projectedStock =
    adjustmentType === 'INCREASE'
      ? currentStock + numQuantity
      : Math.max(0, currentStock - numQuantity);

  const isExcessReduction = adjustmentType === 'DECREASE' && numQuantity > currentStock;
  const isFormValid = Boolean(matchedShuttle && numQuantity > 0 && !isExcessReduction && !isSubmitting);

  const handleValidateAndOpenConfirm = () => {
    if (!matchedShuttle) {
      setError('Vui lòng chọn loại cầu hợp lệ từ danh sách');
      return;
    }
    if (numQuantity <= 0) {
      setError('Số lượng phải lớn hơn 0');
      return;
    }
    if (isExcessReduction) {
      setError(`Số lượng giảm không thể vượt quá tồn hiện tại (${currentStock} quả)`);
      return;
    }
    setError(null);
    setShowConfirm(true);
  };

  const handleExecuteAudit = async () => {
    if (!matchedShuttle || isSubmitting) return;
    try {
      setIsSubmitting(true);
      await createAudit({
        shuttleId: matchedShuttle.id,
        adjustmentType,
        quantityChanged: numQuantity,
      });
      setShowConfirm(false);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Dialog
        isOpen={isStockAuditModalOpen}
        onClose={() => !isSubmitting && closeStockAuditModal()}
        maxWidth="sm:max-w-[380px]"
      >
        <DialogHeader onClose={() => !isSubmitting && closeStockAuditModal()}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center text-sm font-bold">
              <ClipboardCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm">Kiểm Kho Cầu</h3>
              <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full inline-block mt-0.5">
                Cân đối số lượng thực tế
              </span>
            </div>
          </div>
        </DialogHeader>

        <DialogContent>
          <div className="space-y-3">
            {/* 1. Chọn loại cầu */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5 text-xs">
                Loại cầu cần kiểm <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  list="auditShuttlesDatalist"
                  value={shuttleName}
                  onChange={(e) => {
                    setShuttleName(e.target.value);
                    setError(null);
                  }}
                  disabled={isSubmitting}
                  placeholder="Gõ hoặc chọn loại cầu..."
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                />
                <datalist id="auditShuttlesDatalist">
                  {activeShuttles.map((shuttle) => (
                    <option key={shuttle.id} value={shuttle.shuttleName}>
                      {shuttle.shuttleName} (Tồn: {shuttle.remainingQuantity} quả)
                    </option>
                  ))}
                </datalist>
              </div>
              {matchedShuttle && (
                <p className="text-[11px] text-slate-500 font-medium mt-1 ml-1 flex items-center gap-1">
                  <span>Hiện có trong kho:</span>
                  <span className="font-bold text-brand-700">{currentStock} quả</span>
                  <span className="text-slate-400">(~{currentTubes} ống)</span>
                </p>
              )}
              {!matchedShuttle && shuttleName.trim() && (
                <p className="text-[11px] text-rose-500 font-medium mt-1 ml-1">
                  Loại cầu không có trong danh sách kho. Vui lòng chọn loại cầu hiện có.
                </p>
              )}
            </div>

            {/* 2. Chọn thao tác: Tăng (+) hoặc Giảm (-) */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5 text-xs">
                Thao tác điều chỉnh <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setAdjustmentType('INCREASE');
                    setError(null);
                  }}
                  disabled={isSubmitting}
                  className={cn(
                    "h-10 rounded-xl border flex items-center justify-center gap-1.5 font-bold text-xs transition active:scale-95",
                    adjustmentType === 'INCREASE'
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/20"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  )}
                >
                  <span>Tăng kho (+)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAdjustmentType('DECREASE');
                    setError(null);
                  }}
                  disabled={isSubmitting}
                  className={cn(
                    "h-10 rounded-xl border flex items-center justify-center gap-1.5 font-bold text-xs transition active:scale-95",
                    adjustmentType === 'DECREASE'
                      ? "bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-600/20"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  )}
                >
                  <span>Giảm kho (-)</span>
                </button>
              </div>
            </div>

            {/* 3. Nhập số lượng quả */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5 text-xs">
                Số lượng quả {adjustmentType === 'INCREASE' ? 'tăng thêm' : 'giảm bớt'}{' '}
                <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="Ví dụ: 5"
                  value={quantity}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^\d]/g, '');
                    setQuantity(val);
                    setError(null);
                  }}
                  disabled={isSubmitting}
                  className={cn(
                    "w-full border text-slate-800 rounded-xl pl-3 pr-10 py-2.5 text-xs font-semibold focus:outline-none transition",
                    isExcessReduction
                      ? "border-rose-400 bg-rose-50/50 focus:ring-2 focus:ring-rose-500"
                      : "border-slate-200 bg-white focus:ring-2 focus:ring-brand-500"
                  )}
                />
                <span className="absolute right-3 text-[11px] font-bold text-slate-400 pointer-events-none select-none">
                  quả
                </span>
              </div>

              {isExcessReduction && (
                <p className="text-[11px] text-rose-500 font-semibold mt-1 ml-1 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Không thể giảm vượt quá tồn hiện tại ({currentStock} quả).</span>
                </p>
              )}

              {error && !isExcessReduction && (
                <p className="text-[11px] text-rose-500 font-semibold mt-1 ml-1">
                  {error}
                </p>
              )}
            </div>

            {/* 4. Thẻ tóm tắt kết quả sau điều chỉnh */}
            {numQuantity > 0 && !isExcessReduction && (
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 space-y-1.5 text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Dự tính sau điều chỉnh
                </span>
                <div className="flex justify-between items-center text-slate-600">
                  <span>Tồn hiện tại:</span>
                  <span className="font-bold text-slate-700">{currentStock} quả</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Thay đổi:</span>
                  <span
                    className={cn(
                      "font-black",
                      adjustmentType === 'INCREASE' ? "text-emerald-600" : "text-rose-600"
                    )}
                  >
                    {adjustmentType === 'INCREASE' ? `+${numQuantity}` : `-${numQuantity}`} quả
                  </span>
                </div>
                <div className="h-px bg-slate-200/70 my-1" />
                <div className="flex justify-between items-center text-slate-800">
                  <span className="font-bold">Tồn kho mới:</span>
                  <span className="font-black text-sm text-brand-700">
                    {projectedStock} quả{' '}
                    <span className="text-xs font-normal text-slate-400">
                      (~{(projectedStock / piecesPerTube).toFixed(1).replace('.0', '')} ống)
                    </span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </DialogContent>

        <DialogFooter>
          <Button
            onClick={handleValidateAndOpenConfirm}
            disabled={!isFormValid}
            className={`w-full py-2.5 text-xs flex items-center justify-center gap-1.5 ${
              isFormValid
                ? 'bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-500/30'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>Lưu Phiếu Kiểm</span>
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Dialog xác nhận 2 bước */}
      <Dialog
        isOpen={showConfirm}
        onClose={() => !isSubmitting && setShowConfirm(false)}
        maxWidth="sm:max-w-[380px]"
      >
        <DialogHeader onClose={() => !isSubmitting && setShowConfirm(false)}>
          <div className="flex items-center gap-2.5 pr-8">
            <div
              className={cn(
                "w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border shadow-sm",
                adjustmentType === 'INCREASE'
                  ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                  : "bg-rose-50 text-rose-700 border-rose-100"
              )}
            >
              <ClipboardCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm">
                Xác nhận điều chỉnh kho
              </h3>
              <span className="text-[10px] font-semibold text-slate-400">
                Lưu phiếu kiểm & cập nhật tồn kho
              </span>
            </div>
          </div>
        </DialogHeader>

        <DialogContent className="p-4 space-y-3 text-xs">
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
            <div className="flex justify-between items-center text-slate-600">
              <span>Loại cầu:</span>
              <span className="font-bold text-slate-800">{matchedShuttle?.shuttleName}</span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Thao tác:</span>
              <span
                className={cn(
                  "font-bold px-2 py-0.5 rounded-md text-[11px]",
                  adjustmentType === 'INCREASE'
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-rose-100 text-rose-800"
                )}
              >
                {adjustmentType === 'INCREASE' ? `+${numQuantity} quả` : `-${numQuantity} quả`}
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Tồn hiện tại:</span>
              <span className="font-bold text-slate-800">{currentStock} quả</span>
            </div>
            <div className="h-px bg-slate-200/80 my-1" />
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-700">Tồn kho sau kiểm:</span>
              <span className="font-black text-sm text-brand-700">
                {projectedStock} quả
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 p-2.5 bg-amber-50 border border-amber-200/80 rounded-xl text-amber-900 text-[11px] leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Sau khi xác nhận, số lượng tồn kho của loại cầu này sẽ được cập nhật ngay lập tức.
            </span>
          </div>
        </DialogContent>

        <DialogFooter className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowConfirm(false)}
            disabled={isSubmitting}
            className="px-3.5 py-2 text-xs font-semibold"
          >
            Quay lại
          </Button>
          <Button
            size="sm"
            onClick={handleExecuteAudit}
            disabled={isSubmitting}
            className={cn(
              "px-4 py-2 text-xs font-bold text-white shadow-sm flex items-center gap-1.5",
              adjustmentType === 'INCREASE'
                ? "bg-teal-600 hover:bg-teal-700"
                : "bg-rose-600 hover:bg-rose-700"
            )}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Đang lưu...</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Đồng ý lưu</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
};
