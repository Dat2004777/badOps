import React, { useState, useEffect, useMemo } from "react";
import {
  X,
  CheckCircle2,
  AlertCircle,
  Calculator,
  Lock,
  Receipt,
  User,
} from "lucide-react";
import { PlaySession } from "@/types/playSession";
import { cn, formatCurrency } from "@/lib/utils";

interface PaymentDrawerProps {
  session: PlaySession | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmSettle: (
    sessionId: number,
    updatedMembers: {
      memberId: number;
      amount: number;
      isPaid: boolean;
      note?: string | null;
    }[]
  ) => void;
  isUpdating?: boolean;
}

interface MemberEditState {
  memberId: number;
  fullName: string;
  amount: number;
  isPaid: boolean;
  note: string;
}

export const PaymentDrawer: React.FC<PaymentDrawerProps> = ({
  session,
  isOpen,
  onClose,
  onConfirmSettle,
  isUpdating = false,
}) => {
  const [memberStates, setMemberStates] = useState<MemberEditState[]>([]);

  // Sync internal form state when session changes
  useEffect(() => {
    if (session && session.members) {
      const initialStates: MemberEditState[] = session.members.map((m) => ({
        memberId: m.memberId || m.member?.id || 0,
        fullName: m.member?.fullName || "Thành viên",
        amount: m.amount || 0,
        isPaid: m.isPaid || false,
        note: m.note || "",
      }));
      setMemberStates(initialStates);
    } else {
      setMemberStates([]);
    }
  }, [session]);

  // Total allocated vs Grand total
  const totalAllocated = useMemo(() => {
    return memberStates.reduce((sum, m) => sum + (Number(m.amount) || 0), 0);
  }, [memberStates]);

  const grandTotal = session?.grandTotal || 0;
  const difference = totalAllocated - grandTotal;
  const isExactMatch = difference === 0;

  // Handler: Change member amount
  const handleAmountChange = (index: number, val: string) => {
    const parsed = parseInt(val.replace(/\D/g, ""), 10) || 0;
    setMemberStates((prev) =>
      prev.map((item, i) => (i === index ? { ...item, amount: parsed } : item))
    );
  };

  // Handler: Toggle member paid status
  const handlePaidToggle = (index: number) => {
    setMemberStates((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, isPaid: !item.isPaid } : item
      )
    );
  };

  // Handler: Mark all paid
  const handleMarkAllPaid = () => {
    setMemberStates((prev) =>
      prev.map((item) => ({ ...item, isPaid: true }))
    );
  };

  // Quick Action: Split Equally
  const handleAutoSplit = () => {
    if (memberStates.length === 0 || grandTotal <= 0) return;
    const count = memberStates.length;
    const baseShare = Math.floor(grandTotal / count);
    const remainder = grandTotal % count;

    setMemberStates((prev) =>
      prev.map((item, idx) => ({
        ...item,
        // Add remainder to the last person so sum matches exactly
        amount: idx === count - 1 ? baseShare + remainder : baseShare,
      }))
    );
  };

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !isExactMatch || isUpdating) return;

    const payload = memberStates.map((m) => ({
      memberId: m.memberId,
      amount: m.amount,
      isPaid: m.isPaid,
      note: m.note ? m.note : null,
    }));

    onConfirmSettle(session.id, payload);
  };

  if (!isOpen || !session) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-drawer-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm transition-opacity"
    >
      {/* Backdrop click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer Container (Mobile-first bottom sheet) */}
      <div className="relative w-full max-w-lg rounded-t-3xl bg-white shadow-2xl border-t border-slate-200 flex flex-col max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom duration-300">
        {/* Drag handle / Indicator */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1.5 w-12 rounded-full bg-slate-300" />
        </div>

        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <h2 id="payment-drawer-title" className="text-base font-bold text-slate-900">
                Thu Tiền &amp; Chốt Sổ
              </h2>
              <p className="text-xs text-slate-500">
                {session.court?.courtName || "Sân cầu lông"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Summary Card: Total vs Allocated */}
        <div className="bg-slate-50 border-b border-slate-100 px-5 py-3.5">
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="rounded-xl bg-white p-3 border border-slate-200/80 shadow-xs">
              <span className="text-[11px] font-medium text-slate-500 block">
                Tổng tiền cần thu (100%)
              </span>
              <span className="text-base font-bold text-slate-900">
                {formatCurrency(grandTotal)}
              </span>
            </div>

            <div
              className={cn(
                "rounded-xl p-3 border shadow-xs transition-colors",
                isExactMatch
                  ? "bg-emerald-50/70 border-emerald-200"
                  : "bg-amber-50/70 border-amber-200"
              )}
            >
              <span className="text-[11px] font-medium text-slate-500 block">
                Tổng đã phân bổ
              </span>
              <span
                className={cn(
                  "text-base font-bold",
                  isExactMatch ? "text-emerald-700" : "text-amber-700"
                )}
              >
                {formatCurrency(totalAllocated)}
              </span>
            </div>
          </div>

          {/* Validation Status Indicator */}
          <div
            className={cn(
              "flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium border",
              isExactMatch
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : difference > 0
                ? "bg-rose-50 text-rose-700 border-rose-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            )}
          >
            <div className="flex items-center gap-1.5">
              {isExactMatch ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>
                {isExactMatch
                  ? "Khớp chính xác 100% chi phí"
                  : difference > 0
                  ? `Đang dư: ${formatCurrency(Math.abs(difference))}`
                  : `Đang thiếu: ${formatCurrency(Math.abs(difference))}`}
              </span>
            </div>

            {/* Quick Auto-split Button */}
            <button
              type="button"
              onClick={handleAutoSplit}
              className="inline-flex items-center gap-1 rounded-lg bg-white/90 px-2 py-1 text-[11px] font-semibold text-slate-700 shadow-xs border border-slate-200 hover:bg-white transition-all"
            >
              <Calculator className="h-3 w-3 text-purple-600" />
              <span>Chia đều</span>
            </button>
          </div>
        </div>

        {/* Member Allocation List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>Danh sách thành viên ({memberStates.length})</span>
            <button
              type="button"
              onClick={handleMarkAllPaid}
              className="text-purple-600 hover:text-purple-700 font-medium normal-case"
            >
              Đánh dấu tất cả đã trả
            </button>
          </div>

          <div className="space-y-2.5">
            {memberStates.map((member, idx) => (
              <div
                key={member.memberId || idx}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-xl p-3 border transition-all",
                  member.isPaid
                    ? "bg-emerald-50/30 border-emerald-200/80"
                    : "bg-slate-50/60 border-slate-200"
                )}
              >
                {/* Left: Checkbox isPaid & Name (Strict: NO ID) */}
                <label className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={member.isPaid}
                    onChange={() => handlePaidToggle(idx)}
                    className="h-4 w-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500 cursor-pointer accent-purple-600"
                  />
                  <div className="flex items-center gap-1.5 truncate">
                    <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                      {member.fullName}
                    </span>
                  </div>
                </label>

                {/* Right: Amount input in VND */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="relative">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={member.amount === 0 ? "" : member.amount.toLocaleString("vi-VN")}
                      placeholder="0"
                      onChange={(e) => handleAmountChange(idx, e.target.value)}
                      className="w-24 sm:w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-right text-xs sm:text-sm font-bold text-slate-900 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-500">₫</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="border-t border-slate-100 bg-slate-50/70 p-4 safe-bottom flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 active:scale-95 transition-all"
          >
            Hủy bỏ
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!isExactMatch || isUpdating}
            className={cn(
              "flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition-all",
              isExactMatch && !isUpdating
                ? "bg-purple-600 hover:bg-purple-700 active:scale-95"
                : "bg-slate-300 text-slate-500 cursor-not-allowed"
            )}
          >
            <Lock className="h-4 w-4" />
            <span>
              {isUpdating ? "Đang xử lý..." : "Xác nhận & Khóa sổ"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentDrawer;
