import React, { useState, useEffect, useRef } from 'react';
import { LayoutGrid, Trash2, Save, AlertTriangle } from 'lucide-react';
import { Dialog, DialogHeader, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useBadOps } from '@/context/BadOpsContext';
import { cleanNumber } from '@/utils/formatters';

export const CourtModal: React.FC = () => {
  const {
    editingCourtId,
    closeCourtModal,
    courts,
    createCourt,
    updateCourt,
    deleteCourt,
  } = useBadOps();

  const isOpen = editingCourtId !== null;
  const isNew = editingCourtId === 'new';
  const court = typeof editingCourtId === 'number' ? courts.find((c) => c.id === editingCourtId) : null;

  const [name, setName] = useState('');
  const [priceStr, setPriceStr] = useState('');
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
      setPriceStr('');
      setShowDeleteConfirm(false);
      setIsSubmitting(false);
    } else if (court) {
      setName(court.courtName);
      setPriceStr(court.pricePerHour.toLocaleString('vi-VN'));
      setShowDeleteConfirm(false);
      setIsSubmitting(false);
    }
  }, [editingCourtId, court, isNew]);

  const priceNum = cleanNumber(priceStr);
  const isDirty = isNew
    ? name.trim().length > 0 && priceNum > 0
    : name.trim().length > 0 &&
      priceNum > 0 &&
      (name.trim() !== court?.courtName || priceNum !== court?.pricePerHour);

  const handlePriceChange = (val: string) => {
    const raw = val.replace(/[^\d]/g, '');
    setPriceStr(raw ? parseInt(raw, 10).toLocaleString('vi-VN') : '');
  };

  const handleSave = async () => {
    if (!name.trim() || priceNum <= 0 || isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (isNew) {
        await createCourt(name.trim(), priceNum);
      } else if (typeof editingCourtId === 'number') {
        await updateCourt(editingCourtId, name.trim(), priceNum, court?.status || 'IN_USE');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (typeof editingCourtId === 'number' && !isSubmitting) {
      setIsSubmitting(true);
      try {
        await deleteCourt(editingCourtId);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={closeCourtModal} maxWidth="sm:max-w-[360px]">
      <DialogHeader onClose={closeCourtModal}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center text-sm font-bold">
            <LayoutGrid className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 text-sm">
              {isNew ? 'Thêm Sân Mới' : 'Thông Tin Sân'}
            </h3>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block mt-0.5 ${
                isDirty
                  ? 'text-amber-700 bg-amber-100'
                  : isNew
                  ? 'text-purple-700 bg-purple-100'
                  : 'text-emerald-700 bg-emerald-100'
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
                Tên sân <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] text-brand-600 font-semibold bg-brand-50 px-1.5 py-0.5 rounded">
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
              placeholder="Nhập tên sân..."
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="words"
              spellCheck={false}
              className="w-full bg-white border border-brand-400 ring-2 ring-brand-500/20 text-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm transition"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Giá sân / giờ <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] text-brand-600 font-semibold bg-brand-50 px-1.5 py-0.5 rounded">
                Có thể sửa
              </span>
            </div>
            <div className="relative flex items-center">
              <input
                type="text"
                inputMode="numeric"
                value={priceStr}
                onChange={(e) => handlePriceChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && isDirty) handleSave();
                }}
                placeholder="Ví dụ: 120.000"
                className="w-full bg-white border border-brand-400 ring-2 ring-brand-500/20 text-slate-800 rounded-xl pl-3.5 pr-12 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm transition"
              />
              <span className="absolute right-3.5 text-xs font-bold text-slate-400 pointer-events-none select-none">
                /h
              </span>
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
                onClick={closeCourtModal}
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
                  Xác nhận xóa sân?
                </p>
                <p className="text-[11px] text-rose-700/90 mt-0.5 leading-snug">
                  Bạn có chắc muốn xóa &quot;{court?.courtName}&quot;?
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
