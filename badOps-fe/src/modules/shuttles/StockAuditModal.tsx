import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  ClipboardCheck,
  AlertTriangle,
  Loader2,
  Package,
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
  }, [isStockAuditModalOpen]);

  if (!isStockAuditModalOpen) return null;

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

  const handleValidateAndOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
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
    if (!matchedShuttle) return;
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
  // Handle click outside & escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting && !showConfirm) {
        closeStockAuditModal();
      }
    };
    if (isStockAuditModalOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isStockAuditModalOpen, isSubmitting, showConfirm, closeStockAuditModal]);

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={() => {
          if (!isSubmitting) closeStockAuditModal();
        }}
      >
        <div
          className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom duration-300"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center shadow-inner border border-teal-100">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm">
                  Kiểm kho
                </h3>
                <p className="text-[11px] text-slate-400 font-medium">
                  Cân đối lại số lượng cầu thực tế
                </p>
              </div>
            </div>
            <button
              onClick={closeStockAuditModal}
              disabled={isSubmitting}
              className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Form Content */}
          <form onSubmit={handleValidateAndOpenConfirm} className="flex-1 overflow-y-auto p-5 space-y-4">
            {/* 1. Chọn loại cầu */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-slate-400" />
                <span>Loại cầu cần kiểm</span>
                <span className="text-rose-500">*</span>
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
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                />
                <datalist id="auditShuttlesDatalist">
                  {activeShuttles.map((shuttle) => (
                    <option key={shuttle.id} value={shuttle.shuttleName}>
                      {shuttle.shuttleName} (Tồn: {shuttle.remainingQuantity} quả)
                    </option>
                  ))}
                </datalist>
              </div>
              {!matchedShuttle && shuttleName.trim() && (
                <p className="text-[11px] text-rose-500 font-medium ml-1">
                  Loại cầu không có trong danh sách kho. Vui lòng chọn loại cầu hiện có.
                </p>
              )}
            </div>

            {/* Thông tin tồn hiện tại */}
            {matchedShuttle && (
              <div className="p-3 bg-gradient-to-r from-slate-50 to-emerald-50/30 rounded-2xl border border-slate-200 flex items-center justify-between text-xs">
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Tồn kho hiện tại</span>
                  <span className="text-sm font-extrabold text-slate-800">
                    {currentStock} quả{' '}
                    <span className="text-xs font-normal text-slate-400">
                      (~{currentTubes} ống)
                    </span>
                  </span>
                </div>
              </div>
            )}

            {/* 2. Chọn thao tác: Tăng (+) hoặc Giảm (-) */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Thao tác điều chỉnh
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAdjustmentType('INCREASE');
                    setError(null);
                  }}
                  className={cn(
                    "h-12 rounded-2xl border flex items-center justify-center gap-2 font-bold text-xs transition active:scale-98",
                    adjustmentType === 'INCREASE'
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20"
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
                  className={cn(
                    "h-12 rounded-2xl border flex items-center justify-center gap-2 font-bold text-xs transition active:scale-98",
                    adjustmentType === 'DECREASE'
                      ? "bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-600/20"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  )}
                >
                  <span>Giảm kho (-)</span>
                </button>
              </div>
            </div>

            {/* 3. Nhập số lượng quả */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-700">
                  Số lượng quả {adjustmentType === 'INCREASE' ? 'tăng thêm' : 'giảm bớt'}
                </label>
                <span className="text-[10px] text-slate-400 font-semibold">Đơn vị: Quả</span>
              </div>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="Nhập số quả..."
                value={quantity}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^\d]/g, '');
                  setQuantity(val);
                  setError(null);
                }}
                className={cn(
                  "w-full h-11 px-3.5 rounded-xl border text-sm font-bold text-slate-800 focus:outline-none transition",
                  isExcessReduction
                    ? "border-rose-400 bg-rose-50/50 focus:ring-2 focus:ring-rose-500"
                    : "border-slate-200 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-brand-500"
                )}
              />

              {isExcessReduction && (
                <p className="text-[11px] text-rose-500 font-semibold pt-0.5 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Không thể giảm vượt quá tồn hiện tại ({currentStock} quả).</span>
                </p>
              )}

              {error && !isExcessReduction && (
                <p className="text-[11px] text-rose-500 font-semibold pt-0.5">
                  {error}
                </p>
              )}
            </div>

            {/* 4. Thẻ tóm tắt kết quả sau điều chỉnh */}
            {numQuantity > 0 && !isExcessReduction && (
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5 text-xs">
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

            {/* Footer Buttons */}
            <div className="pt-2 flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={closeStockAuditModal}
                disabled={isSubmitting}
                className="flex-1 h-11 text-xs"
              >
                Hủy
              </Button>
              <button
                type="submit"
                disabled={isSubmitting || !matchedShuttle || numQuantity <= 0 || isExcessReduction}
                className={cn(
                  "flex-[2] h-11 rounded-xl font-bold text-xs text-white transition active:scale-98 flex items-center justify-center gap-1.5",
                  isSubmitting || !matchedShuttle || numQuantity <= 0 || isExcessReduction
                    ? "bg-slate-300 cursor-not-allowed text-slate-500"
                    : adjustmentType === 'INCREASE'
                    ? "bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-600/30"
                    : "bg-rose-600 hover:bg-rose-700 shadow-sm shadow-rose-600/30"
                )}
              >
                <span>Xác nhận điều chỉnh</span>
              </button>
            </div>
          </form>
        </div>
      </div>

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

        <DialogFooter className="p-4 pt-0 flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowConfirm(false)}
            disabled={isSubmitting}
            className="flex-1 py-2.5 text-xs"
          >
            Hủy
          </Button>
          <button
            type="button"
            onClick={handleExecuteAudit}
            disabled={isSubmitting}
            className={cn(
              "flex-1 py-2.5 rounded-xl text-white font-bold text-xs transition active:scale-95 flex items-center justify-center gap-1.5 shadow-sm",
              adjustmentType === 'INCREASE'
                ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20"
                : "bg-rose-600 hover:bg-rose-700 shadow-rose-600/20"
            )}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Đang lưu...</span>
              </>
            ) : (
              <span>Xác nhận lưu</span>
            )}
          </button>
        </DialogFooter>
      </Dialog>
    </>
  );
};
