import React, { useState, useEffect, useRef } from 'react';
import { Feather, Trash2, Save, AlertTriangle } from 'lucide-react';
import { Dialog, DialogHeader, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useBadOps } from '@/context/BadOpsContext';
import { cleanNumber } from '@/utils/formatters';

export const ShuttleModal: React.FC = () => {
  const {
    editingShuttleId,
    closeShuttleModal,
    shuttles,
    createShuttle,
    updateShuttle,
    deleteShuttle,
  } = useBadOps();

  const isOpen = editingShuttleId !== null;
  const isNew = editingShuttleId === 'new';
  const shuttle = typeof editingShuttleId === 'number' ? shuttles.find((s) => s.id === editingShuttleId) : null;

  const [name, setName] = useState('');
  const [sellPriceStr, setSellPriceStr] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const isComposingRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isNew) {
      setName('');
      setSellPriceStr('25.000');
      setShowDeleteConfirm(false);
      setIsSubmitting(false);
    } else if (shuttle) {
      setName(shuttle.shuttleName);
      setSellPriceStr(shuttle.pieceSellPrice.toLocaleString('vi-VN'));
      setShowDeleteConfirm(false);
      setIsSubmitting(false);
    }
  }, [editingShuttleId, shuttle, isNew]);

  const sellPriceNum = cleanNumber(sellPriceStr);
  const buyPriceNum = shuttle?.pieceCostPrice || 0;
  const estimatedProfit = sellPriceNum && buyPriceNum ? sellPriceNum - buyPriceNum : 0;

  const isDirty = isNew
    ? name.trim().length > 0 && sellPriceNum > 0
    : name.trim().length > 0 &&
      sellPriceNum > 0 &&
      (name.trim() !== shuttle?.shuttleName || sellPriceNum !== shuttle?.pieceSellPrice);

  const handleSellChange = (val: string) => {
    const raw = val.replace(/[^\d]/g, '');
    setSellPriceStr(raw ? parseInt(raw, 10).toLocaleString('vi-VN') : '');
  };

  const handleSave = async () => {
    if (!name.trim() || sellPriceNum <= 0 || isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (isNew) {
        await createShuttle(name.trim(), sellPriceNum);
      } else if (typeof editingShuttleId === 'number') {
        await updateShuttle(editingShuttleId, name.trim(), sellPriceNum, shuttle?.status || 'IN_USE');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (typeof editingShuttleId === 'number' && !isSubmitting) {
      setIsSubmitting(true);
      try {
        await deleteShuttle(editingShuttleId);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={closeShuttleModal} maxWidth="sm:max-w-[360px]">
      <DialogHeader onClose={closeShuttleModal}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center text-sm font-bold">
            <Feather className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 text-sm">
              {isNew ? 'Thêm Loại Cầu Mới' : 'Thông Tin Loại Cầu'}
            </h3>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block mt-0.5 ${
                isDirty
                  ? 'text-amber-700 bg-amber-100'
                  : isNew
                  ? 'text-purple-700 bg-purple-100'
                  : 'text-teal-700 bg-teal-100'
              }`}
            >
              {isDirty ? 'Đã có thay đổi' : isNew ? 'Thêm mới' : 'Sẵn sàng chỉnh sửa'}
            </span>
          </div>
        </div>
      </DialogHeader>

      <DialogContent>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Tên loại cầu <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] text-teal-700 font-semibold bg-teal-50 px-1.5 py-0.5 rounded">
                Có thể sửa
              </span>
            </div>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onCompositionStart={() => {
                isComposingRef.current = true;
              }}
              onCompositionEnd={(e) => {
                isComposingRef.current = false;
                setName(e.currentTarget.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isComposingRef.current && !e.nativeEvent.isComposing && isDirty) {
                  handleSave();
                }
              }}
              placeholder="Nhập tên loại cầu..."
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="words"
              spellCheck={false}
              className="w-full bg-white border border-teal-400 ring-2 ring-teal-500/20 text-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-sm transition"
            />
          </div>

          {!isNew && shuttle && (
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold text-slate-700">Số lượng tồn kho</label>
                <span className="text-[10px] text-slate-400 italic">Quản lý qua phiếu nhập</span>
              </div>
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={shuttle.remainingQuantity}
                  disabled
                  className="w-full bg-slate-100 border border-slate-200 text-slate-500 rounded-xl pl-3.5 pr-14 py-2.5 text-sm font-semibold focus:outline-none cursor-not-allowed select-none opacity-90"
                />
                <span className="absolute right-3.5 text-xs font-bold text-slate-400 pointer-events-none select-none">
                  quả
                </span>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Thu vào / quả</label>
                <input
                  type="text"
                  value={
                    !isNew && shuttle?.pieceCostPrice
                      ? shuttle.pieceCostPrice.toLocaleString('vi-VN')
                      : isNew
                      ? 'Chưa nhập kho'
                      : '-'
                  }
                  disabled
                  className="w-full bg-slate-100 border border-slate-200 text-slate-500 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none cursor-not-allowed select-none opacity-90"
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Bán ra / quả <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[9px] text-teal-700 font-semibold bg-teal-50 px-1 py-0.5 rounded">
                    Có thể sửa
                  </span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={sellPriceStr}
                  onChange={(e) => handleSellChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && isDirty) handleSave();
                  }}
                  className="w-full bg-white border border-teal-400 ring-2 ring-teal-500/20 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-sm transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Lãi ước tính / quả</label>
              <input
                type="text"
                value={
                  estimatedProfit > 0
                    ? `+${estimatedProfit.toLocaleString('vi-VN')}đ/quả`
                    : estimatedProfit < 0
                    ? `${estimatedProfit.toLocaleString('vi-VN')}đ/quả`
                    : '-'
                }
                disabled
                className="w-full bg-slate-100 border border-slate-200 text-emerald-600 font-bold rounded-xl px-3.5 py-2.5 text-xs focus:outline-none cursor-not-allowed select-none opacity-90"
              />
            </div>
          </div>
        </div>
      </DialogContent>

      <DialogFooter>
        {!showDeleteConfirm ? (
          <div className="grid grid-cols-2 gap-2.5">
            {!isNew ? (
              <Button
                variant="destructive"
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full py-2.5 text-xs flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa</span>
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={closeShuttleModal}
                className="w-full py-2.5 text-xs"
              >
                Hủy
              </Button>
            )}

            <Button
              onClick={handleSave}
              disabled={!isDirty || isSubmitting}
              className={`w-full py-2.5 text-xs flex items-center justify-center gap-1.5 ${
                isDirty && !isSubmitting
                  ? 'bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-500/25'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Đang lưu...' : 'Lưu'}</span>
            </Button>
          </div>
        ) : (
          <div className="space-y-3 bg-rose-50/90 border border-rose-200 rounded-2xl p-3">
            <div className="flex items-start gap-2.5 text-rose-700">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold text-rose-900 leading-snug">
                  Xác nhận xóa loại cầu?
                </p>
                <p className="text-[11px] text-rose-700/90 mt-0.5 leading-snug">
                  Bạn có chắc muốn xóa &quot;{shuttle?.shuttleName}&quot;?
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isSubmitting}
                className="py-1.5"
              >
                Hủy
              </Button>
              <Button
                variant="destructiveSolid"
                size="sm"
                onClick={handleDelete}
                disabled={isSubmitting}
                className="py-1.5"
              >
                {isSubmitting ? 'Đang xóa...' : 'Xác nhận xóa'}
              </Button>
            </div>
          </div>
        )}
      </DialogFooter>
    </Dialog>
  );
};
