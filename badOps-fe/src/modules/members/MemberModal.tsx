import React, { useState, useEffect, useRef } from 'react';
import { UserPen, Trash2, Save, AlertTriangle } from 'lucide-react';
import { Dialog, DialogHeader, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useBadOps } from '@/context/BadOpsContext';

export const MemberModal: React.FC = () => {
  const {
    editingMemberId,
    closeMemberModal,
    members,
    createMember,
    updateMember,
    deleteMember,
  } = useBadOps();

  const isOpen = editingMemberId !== null;
  const isNew = editingMemberId === 'new';
  const member = typeof editingMemberId === 'number' ? members.find((m) => m.id === editingMemberId) : null;

  const [name, setName] = useState('');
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
      setShowDeleteConfirm(false);
      setIsSubmitting(false);
    } else if (member) {
      setName(member.fullName);
      setShowDeleteConfirm(false);
      setIsSubmitting(false);
    }
  }, [editingMemberId, member, isNew]);

  const isDirty = isNew ? name.trim().length > 0 : name.trim().length > 0 && name.trim() !== member?.fullName;

  const handleSave = async () => {
    if (!name.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (isNew) {
        await createMember(name.trim());
      } else if (typeof editingMemberId === 'number') {
        await updateMember(editingMemberId, name.trim());
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (typeof editingMemberId === 'number' && !isSubmitting) {
      setIsSubmitting(true);
      try {
        await deleteMember(editingMemberId);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={closeMemberModal} maxWidth="sm:max-w-[360px]">
      <DialogHeader onClose={closeMemberModal}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center text-sm font-bold">
            <UserPen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 text-sm">
              {isNew ? 'Thêm Thành Viên Mới' : 'Thông Tin Thành Viên'}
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
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Họ và tên thành viên <span className="text-rose-500">*</span>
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
            placeholder="Nhập tên thành viên..."
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="words"
            spellCheck={false}
            className="w-full bg-white border border-brand-400 ring-2 ring-brand-500/20 text-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm transition"
          />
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
                onClick={closeMemberModal}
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
                  Xác nhận xóa thành viên?
                </p>
                <p className="text-[11px] text-rose-700/90 mt-0.5 leading-snug">
                  Bạn có chắc muốn xóa &quot;{member?.fullName}&quot;?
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
