import React, { useState, useEffect } from 'react';
import {
  Clock,
  Users,
  StickyNote,
  Receipt,
  Feather,
  Plus,
  Trash2,
  AlertTriangle,
  Play,
  Flag,
  CheckCheck,
  Check,
  LayoutGrid,
  Calendar,
  RotateCcw,
  Edit3,
} from 'lucide-react';
import { Dialog, DialogHeader, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useBadOps } from '@/context/BadOpsContext';
import {
  cleanNumber,
  formatDateDisplay,
  formatTimeRange,
  formatVND,
  formatNumberVN,
  getStatusMeta,
  calculateDurationHours,
} from '@/utils/formatters';

export const PlaySessionDetailModal: React.FC = () => {
  const {
    selectedSessionId,
    closeSessionDetail,
    sessions,
    courts: clubCourts,
    members: clubMembers,
    shuttles,
    addCourtToSession,
    removeCourtFromSession,
    addShuttleToSession,
    removeShuttleFromSession,
    addMemberToSession,
    removeMemberFromSession,
    transitionSessionStatus,
    cancelSession,
    deleteSession,
    saveSessionDetail,
    showToast,
  } = useBadOps();

  const session = sessions.find((s) => s.id === selectedSessionId);
  const isOpen = selectedSessionId !== null && !!session;

  // Local draft state for editing session detail without auto-syncing on every keystroke
  const [note, setNote] = useState('');
  const [serviceFeeStr, setServiceFeeStr] = useState('0');
  const [courtRates, setCourtRates] = useState<string[]>([]);
  const [shuttlePrices, setShuttlePrices] = useState<string[]>([]);
  const [shuttleQuantities, setShuttleQuantities] = useState<number[]>([]);
  const [memberNotes, setMemberNotes] = useState<Record<number, string>>({});
  const [memberAllocations, setMemberAllocations] = useState<
    Array<{ amount: number; amountStr: string; isManual: boolean; isPaid: boolean }>
  >([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Inline forms
  const [isAddCourtOpen, setIsAddCourtOpen] = useState(false);
  const [newCourtName, setNewCourtName] = useState('');

  const [isAddShuttleOpen, setIsAddShuttleOpen] = useState(false);
  const [newShuttleName, setNewShuttleName] = useState('');
  const [newShuttleQty, setNewShuttleQty] = useState('1');

  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberNote, setNewMemberNote] = useState('');

  // Cancellation view
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSettlementConfirm, setShowSettlementConfirm] = useState(false);

  useEffect(() => {
    if (session && isOpen) {
      setNote(session.note || '');
      setServiceFeeStr(formatNumberVN(session.totalServiceFee));
      setCourtRates((session.courts || []).map((c) => formatNumberVN(c?.pricePerHour)));
      setShuttlePrices((session.shuttlesUsed || []).map((s) => formatNumberVN(s?.pricePerPiece)));
      setShuttleQuantities((session.shuttlesUsed || []).map((s) => s?.quantity ?? 1));
      const notesMap: Record<number, string> = {};
      const allocs = (session.members || []).map((m) => {
        const amt = m?.amount ?? 0;
        return {
          amount: amt,
          amountStr: formatNumberVN(amt),
          isManual: Boolean(m?.isManual),
          isPaid: Boolean(m?.isPaid),
        };
      });
      (session.members || []).forEach((m, idx) => {
        notesMap[idx] = m?.note || '';
      });

      // Chỉ làm tròn ban đầu duy nhất 1 lần nếu phiên chưa từng có tiền nào (tất cả = 0) và chưa từng sửa tay
      const hasAnyManual = allocs.some((a) => a.isManual);
      const allZero = allocs.length > 0 && allocs.every((a) => a.amount === 0);
      if (!hasAnyManual && allZero) {
        const durHrs = calculateDurationHours(session.startTime, session.endTime);
        const courtFee = (session.courts || []).reduce(
          (sum, c) => sum + Math.round(durHrs * (c?.pricePerHour || 0)),
          0
        );
        const shutFee = (session.shuttlesUsed || []).reduce(
          (sum, s) => sum + (s.quantity || 0) * (s.pricePerPiece || 0),
          0
        );
        const servFee = session.totalServiceFee || 0;
        const total = courtFee + shutFee + servFee;
        if (total > 0) {
          const initialShare = Math.ceil(total / allocs.length / 1000) * 1000;
          allocs.forEach((a) => {
            a.amount = initialShare;
            a.amountStr = formatNumberVN(initialShare);
            a.isManual = false;
          });
        }
      }

      setMemberNotes(notesMap);
      setMemberAllocations(allocs);
      setIsAddCourtOpen(false);
      setIsAddShuttleOpen(false);
      setIsAddMemberOpen(false);
      setShowCancelConfirm(false);
      setShowDeleteConfirm(false);
      setShowSettlementConfirm(false);
      setIsSubmitting(false);
    }
  }, [session?.id, isOpen, (session?.members || []).length]);

  if (!session) return null;

  const isReadOnly = session.status === 'COMPLETED' || session.status === 'CANCELLED';
  const courtsDisplay = (session?.courts || []).map((c) => c?.courtName).filter(Boolean).join(', ') || 'sân';
  const dateStr = session ? formatDateDisplay(session.startTime) : '';
  const timeRange = session ? formatTimeRange(session.startTime, session.endTime) : '';
  const statusMeta = session ? getStatusMeta(session.status) : getStatusMeta('UPCOMING');

  // Getters for draft values with fallback to session
  const getCourtRateStr = (idx: number) => {
    if (courtRates[idx] !== undefined) return courtRates[idx];
    return formatNumberVN(session?.courts?.[idx]?.pricePerHour);
  };

  const getShuttlePriceStr = (idx: number) => {
    if (shuttlePrices[idx] !== undefined) return shuttlePrices[idx];
    return formatNumberVN(session?.shuttlesUsed?.[idx]?.pricePerPiece);
  };

  const getShuttleQty = (idx: number) => {
    if (shuttleQuantities[idx] !== undefined) return shuttleQuantities[idx];
    return session?.shuttlesUsed?.[idx]?.quantity ?? 1;
  };

  const getMemberNote = (idx: number) => {
    if (memberNotes[idx] !== undefined) return memberNotes[idx];
    return session?.members?.[idx]?.note ?? '';
  };

  // Duration
  const dur = session ? calculateDurationHours(session.startTime, session.endTime) : 0;

  // Live computed draft values for responsive UI
  const computedCourts = (session?.courts || []).map((c, idx) => {
    const rate = cleanNumber(getCourtRateStr(idx));
    return {
      ...c,
      pricePerHour: rate,
      totalCourtFee: Math.round(dur * rate),
    };
  });
  const computedTotalCourtFee = computedCourts.reduce((sum, c) => sum + (c.totalCourtFee || 0), 0);

  const computedShuttles = (session?.shuttlesUsed || []).map((s, idx) => {
    const qty = getShuttleQty(idx);
    const price = cleanNumber(getShuttlePriceStr(idx));
    return {
      ...s,
      quantity: qty,
      pricePerPiece: price,
      totalPrice: qty * price,
    };
  });
  const computedTotalShuttlecockFee = computedShuttles.reduce((sum, s) => sum + (s.totalPrice || 0), 0);
  const totalShuttlesCount = computedShuttles.reduce((sum, s) => sum + (s.quantity || 0), 0);

  const computedTotalServiceFee = cleanNumber(serviceFeeStr);
  const computedGrandTotal = computedTotalCourtFee + computedTotalShuttlecockFee + computedTotalServiceFee;
  const membersList = session?.members || [];
  const totalMembersCount = membersList.length;

  const getMemberAmount = (idx: number): number => {
    if (isReadOnly) return membersList[idx]?.amount || 0;
    if (memberAllocations[idx] !== undefined) {
      return memberAllocations[idx].amount;
    }
    return membersList[idx]?.amount || 0;
  };

  const getMemberAmountStr = (idx: number): string => {
    if (isReadOnly) return formatNumberVN(membersList[idx]?.amount || 0);
    if (memberAllocations[idx] !== undefined) {
      return memberAllocations[idx].amountStr;
    }
    return formatNumberVN(membersList[idx]?.amount || 0);
  };

  const getMemberIsManual = (idx: number): boolean => {
    if (isReadOnly) return Boolean(membersList[idx]?.isManual);
    if (memberAllocations[idx] !== undefined) {
      return Boolean(memberAllocations[idx].isManual);
    }
    return Boolean(membersList[idx]?.isManual);
  };

  const getMemberIsPaid = (idx: number): boolean => {
    if (isReadOnly) return Boolean(membersList[idx]?.isPaid);
    if (memberAllocations[idx] !== undefined) {
      return Boolean(memberAllocations[idx].isPaid);
    }
    return Boolean(membersList[idx]?.isPaid);
  };

  const paidMembersCount = membersList.filter((_, idx) => getMemberIsPaid(idx)).length;
  const totalAllocated = membersList.reduce((sum, _, idx) => sum + getMemberAmount(idx), 0);
  const diff = totalAllocated - computedGrandTotal;
  const hasAnyManual = membersList.some((_, idx) => getMemberIsManual(idx));

  const isToday = dateStr === 'Hôm nay';
  const dateBadgeClass = isToday
    ? 'bg-amber-100 text-amber-900 border-amber-200/70'
    : 'bg-slate-100 text-slate-700 border-slate-200';

  // Dirty check: Only enable Save button when there are actual changes
  const checkDirty = (): boolean => {
    if (!session) return false;

    // 1. Note changed?
    if (note.trim() !== (session.note || '').trim()) return true;

    // 2. Service fee changed?
    if (cleanNumber(serviceFeeStr) !== (session.totalServiceFee || 0)) return true;

    // 3. Court rates changed?
    const courts = session.courts || [];
    const courtsChanged = courts.some((c, idx) => {
      const currentRate = cleanNumber(getCourtRateStr(idx));
      return currentRate !== (c?.pricePerHour ?? 0);
    });
    if (courtsChanged) return true;

    // 4. Shuttle prices or quantities changed?
    const shuttles = session.shuttlesUsed || [];
    const shuttlesChanged = shuttles.some((s, idx) => {
      const currentQty = getShuttleQty(idx);
      const currentPrice = cleanNumber(getShuttlePriceStr(idx));
      return currentQty !== (s?.quantity ?? 1) || currentPrice !== (s?.pricePerPiece ?? 0);
    });
    if (shuttlesChanged) return true;

    // 5. Member notes, amounts, manual status, or paid status changed?
    const members = session.members || [];
    const membersChanged = members.some((m, idx) => {
      const currentNote = getMemberNote(idx);
      const noteChanged = currentNote.trim() !== (m?.note || '').trim();
      const currentAmount = getMemberAmount(idx);
      const amountChanged = currentAmount !== (m?.amount ?? 0);
      const currentIsManual = getMemberIsManual(idx);
      const manualChanged = currentIsManual !== Boolean(m?.isManual);
      const currentIsPaid = getMemberIsPaid(idx);
      const paidChanged = currentIsPaid !== Boolean(m?.isPaid);
      return noteChanged || amountChanged || manualChanged || paidChanged;
    });
    if (membersChanged) return true;

    return false;
  };

  const isDirty = checkDirty();

  // Handlers for local edits
  const handleNoteChange = (val: string) => {
    setNote(val);
  };

  const handleServiceFeeChange = (val: string) => {
    const raw = val.replace(/[^\d]/g, '');
    setServiceFeeStr(raw ? parseInt(raw, 10).toLocaleString('vi-VN') : '');
  };

  const handleServiceFeeBlur = () => {
    if (!serviceFeeStr) {
      setServiceFeeStr('0');
    }
  };

  const handleCourtRateChange = (courtIdx: number, val: string) => {
    const raw = val.replace(/[^\d]/g, '');
    const formatted = raw ? parseInt(raw, 10).toLocaleString('vi-VN') : '';
    setCourtRates((prev) => {
      const next = [...prev];
      const courts = session.courts || [];
      for (let i = 0; i < courtIdx; i++) {
        if (next[i] === undefined) {
          next[i] = formatNumberVN(courts[i]?.pricePerHour);
        }
      }
      next[courtIdx] = formatted;
      return next;
    });
  };

  const handleCourtRateBlur = (courtIdx: number) => {
    if (!courtRates[courtIdx]) {
      setCourtRates((prev) => {
        const next = [...prev];
        next[courtIdx] = '0';
        return next;
      });
    }
  };

  const handleShuttlePriceChange = (shuttleIdx: number, val: string) => {
    const raw = val.replace(/[^\d]/g, '');
    const formatted = raw ? parseInt(raw, 10).toLocaleString('vi-VN') : '';
    setShuttlePrices((prev) => {
      const next = [...prev];
      const shuttlesUsed = session.shuttlesUsed || [];
      for (let i = 0; i < shuttleIdx; i++) {
        if (next[i] === undefined) {
          next[i] = formatNumberVN(shuttlesUsed[i]?.pricePerPiece);
        }
      }
      next[shuttleIdx] = formatted;
      return next;
    });
  };

  const handleShuttlePriceBlur = (shuttleIdx: number) => {
    if (!shuttlePrices[shuttleIdx]) {
      setShuttlePrices((prev) => {
        const next = [...prev];
        next[shuttleIdx] = '0';
        return next;
      });
    }
  };

  const handleShuttleQtyChange = (shuttleIdx: number, val: string) => {
    const raw = cleanNumber(val);
    const su = session.shuttlesUsed[shuttleIdx];
    const shuttle = (shuttles || []).find((s) => s.id === su?.shuttleId);
    let finalVal = raw;
    if (shuttle && raw > shuttle.remainingQuantity) {
      showToast(`Kho chỉ còn tối đa ${shuttle.remainingQuantity} quả "${shuttle.shuttleName}"!`, 'error');
      finalVal = Math.max(1, shuttle.remainingQuantity);
    }
    setShuttleQuantities((prev) => {
      const next = [...prev];
      for (let i = 0; i < shuttleIdx; i++) {
        if (next[i] === undefined) {
          next[i] = session.shuttlesUsed[i]?.quantity ?? 1;
        }
      }
      next[shuttleIdx] = finalVal;
      return next;
    });
  };

  const handleShuttleQtyBlur = (shuttleIdx: number) => {
    if (!shuttleQuantities[shuttleIdx] || shuttleQuantities[shuttleIdx] <= 0) {
      setShuttleQuantities((prev) => {
        const next = [...prev];
        next[shuttleIdx] = 1;
        return next;
      });
    }
  };

  const handleShuttleQtyDelta = (shuttleIdx: number, delta: number) => {
    const su = session.shuttlesUsed[shuttleIdx];
    const shuttle = (shuttles || []).find((s) => s.id === su?.shuttleId);
    setShuttleQuantities((prev) => {
      const next = [...prev];
      for (let i = 0; i < shuttleIdx; i++) {
        if (next[i] === undefined) {
          next[i] = session.shuttlesUsed[i]?.quantity ?? 1;
        }
      }
      const current =
        next[shuttleIdx] !== undefined ? next[shuttleIdx] : (session.shuttlesUsed[shuttleIdx]?.quantity ?? 1);
      if (delta > 0 && shuttle && current + delta > shuttle.remainingQuantity) {
        showToast(`Kho chỉ còn tối đa ${shuttle.remainingQuantity} quả "${shuttle.shuttleName}"!`, 'error');
        return next;
      }
      next[shuttleIdx] = Math.max(1, current + delta);
      return next;
    });
  };

  const handleMemberNoteChange = (memberIdx: number, val: string) => {
    setMemberNotes((prev) => ({
      ...prev,
      [memberIdx]: val,
    }));
  };

  const handleMemberAmountChange = (memberIdx: number, val: string) => {
    const rawDigits = val.replace(/[^\d]/g, '');
    const num = rawDigits ? parseInt(rawDigits, 10) : 0;
    const formatted = rawDigits ? parseInt(rawDigits, 10).toLocaleString('vi-VN') : '';
    setMemberAllocations((prev) => {
      const next = [...prev];
      for (let i = 0; i <= memberIdx; i++) {
        if (!next[i]) {
          const amt = membersList[i]?.amount || 0;
          next[i] = {
            amount: amt,
            amountStr: formatNumberVN(amt),
            isManual: Boolean(membersList[i]?.isManual),
            isPaid: Boolean(membersList[i]?.isPaid),
          };
        }
      }
      next[memberIdx] = {
        ...next[memberIdx],
        amount: num,
        amountStr: formatted,
        isManual: true,
      };
      return next;
    });
  };

  const handleMemberAmountBlur = (memberIdx: number) => {
    setMemberAllocations((prev) => {
      const next = [...prev];
      const current = next[memberIdx];
      if (current && !current.amountStr) {
        next[memberIdx] = {
          ...current,
          amount: 0,
          amountStr: '0',
          isManual: true,
        };
      }
      return next;
    });
  };

  const handleToggleMemberPaid = (memberIdx: number) => {
    setMemberAllocations((prev) => {
      const next = [...prev];
      for (let i = 0; i <= memberIdx; i++) {
        if (!next[i]) {
          const amt = membersList[i]?.amount || 0;
          next[i] = {
            amount: amt,
            amountStr: formatNumberVN(amt),
            isManual: Boolean(membersList[i]?.isManual),
            isPaid: Boolean(membersList[i]?.isPaid),
          };
        }
      }
      next[memberIdx] = {
        ...next[memberIdx],
        isPaid: !next[memberIdx].isPaid,
      };
      return next;
    });
  };

  const handleResetSplit = () => {
    if (totalMembersCount === 0) return;
    const equalShare = Math.ceil(computedGrandTotal / totalMembersCount / 1000) * 1000;
    setMemberAllocations(
      membersList.map((_, idx) => ({
        amount: equalShare,
        amountStr: formatNumberVN(equalShare),
        isManual: false,
        isPaid: getMemberIsPaid(idx),
      }))
    );
    showToast('Đã chia đều lại tiền cho tất cả thành viên!');
  };

  const handleRemoveCourt = async (courtIdx: number) => {
    await removeCourtFromSession(session.id, courtIdx);
    setCourtRates((prev) => prev.filter((_, idx) => idx !== courtIdx));
  };

  const handleRemoveShuttle = async (shuttleIdx: number) => {
    await removeShuttleFromSession(session.id, shuttleIdx);
    setShuttlePrices((prev) => prev.filter((_, idx) => idx !== shuttleIdx));
    setShuttleQuantities((prev) => prev.filter((_, idx) => idx !== shuttleIdx));
  };

  const handleSaveDetail = async () => {
    if (!isDirty || isSubmitting || !session || (totalMembersCount > 0 && diff < 0)) return;
    setIsSubmitting(true);
    try {
      const courtRatesNum = (session.courts || []).map((_, idx) => cleanNumber(getCourtRateStr(idx)));
      const shuttleUpdatesList = (session.shuttlesUsed || []).map((_, idx) => ({
        quantity: getShuttleQty(idx),
        pricePerPiece: cleanNumber(getShuttlePriceStr(idx)),
      }));
      const memberAllocationsList = (session.members || []).map((_, idx) => ({
        amount: getMemberAmount(idx),
        isManual: getMemberIsManual(idx),
        isPaid: getMemberIsPaid(idx),
      }));

      const success = await saveSessionDetail(session.id, {
        note: note.trim(),
        totalServiceFee: cleanNumber(serviceFeeStr),
        courtRates: courtRatesNum,
        shuttleUpdates: shuttleUpdatesList,
        memberNotes,
        memberAllocations: memberAllocationsList,
      });

      if (success) {
        setCourtRates(courtRatesNum.map((r) => formatNumberVN(r)));
        setShuttlePrices(shuttleUpdatesList.map((s) => formatNumberVN(s.pricePerPiece)));
        setShuttleQuantities(shuttleUpdatesList.map((s) => s.quantity));
      }
    } catch (err: any) {
      console.error('Lỗi lưu chi tiết phiên đánh:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmSettlement = async () => {
    if (!session || (totalMembersCount > 0 && diff < 0) || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const memberAllocationsList = (session.members || []).map((m, idx) => ({
        ...m,
        amount: getMemberAmount(idx),
        isManual: getMemberIsManual(idx),
        note: getMemberNote(idx),
        isPaid: true,
      }));

      await transitionSessionStatus(session.id, {
        note: note.trim(),
        totalServiceFee: cleanNumber(serviceFeeStr),
        courts: computedCourts,
        shuttlesUsed: computedShuttles,
        grandTotal: computedGrandTotal,
        members: memberAllocationsList,
      });
    } catch (err: any) {
      console.error('Lỗi chốt quyết toán:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmAddCourt = () => {
    if (!newCourtName.trim()) return;
    addCourtToSession(session.id, newCourtName.trim());
    setNewCourtName('');
    setIsAddCourtOpen(false);
  };

  const handleConfirmAddShuttle = () => {
    const trimmed = newShuttleName.trim();
    if (!trimmed) return;
    const shuttle = (shuttles || []).find(
      (s) => s.shuttleName.toLowerCase() === trimmed.toLowerCase()
    );
    if (!shuttle) {
      showToast(`Loại cầu "${trimmed}" không tồn tại trong kho! Vui lòng lập phiếu nhập kho trước.`, 'error');
      return;
    }
    if (shuttle.remainingQuantity <= 0) {
      showToast(`Loại cầu "${shuttle.shuttleName}" đã hết (tồn kho: 0 quả)! Không thể thêm.`, 'error');
      return;
    }
    const qty = cleanNumber(newShuttleQty) || 1;
    const existing = (session.shuttlesUsed || []).find((su) => su.shuttleId === shuttle.id);
    const currentQty = existing ? existing.quantity : 0;
    if (currentQty + qty > shuttle.remainingQuantity) {
      showToast(`Kho chỉ còn ${shuttle.remainingQuantity} quả "${shuttle.shuttleName}" (phiên đã dùng: ${currentQty}). Không đủ số lượng!`, 'error');
      return;
    }
    addShuttleToSession(session.id, trimmed, qty);
    setNewShuttleName('');
    setNewShuttleQty('1');
    setIsAddShuttleOpen(false);
  };

  const handleConfirmAddMember = () => {
    if (!newMemberName.trim()) return;
    addMemberToSession(session.id, newMemberName.trim(), newMemberNote.trim());
    setNewMemberName('');
    setNewMemberNote('');
    setIsAddMemberOpen(false);
  };

  const availableCourtsToAdd = (clubCourts || []).filter(
    (c) => !(session?.courts || []).some((sc) => sc?.courtId === c?.id)
  );

  const availableMembersToAdd = (clubMembers || []).filter(
    (cm) => !(session?.members || []).some((sm) => sm?.fullName?.toLowerCase() === cm?.fullName?.toLowerCase())
  );

  return (
    <>
      <Dialog isOpen={isOpen} onClose={closeSessionDetail} maxWidth="sm:max-w-[420px]">
      {/* Header Modal */}
      <DialogHeader onClose={closeSessionDetail}>
        <div className="space-y-2.5">
          {/* Title Row */}
          <div className="flex items-center gap-2.5 pr-8">
            <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center shrink-0 shadow-sm border border-brand-100">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm">
                Thông Tin Lịch
              </h3>
              <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-full inline-block">
                Chi tiết buổi chơi
              </span>
            </div>
          </div>

          {/* Row 1: Date badge & Status badge */}
          <div className="flex justify-between items-center gap-2 pr-8">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border shrink-0 ${dateBadgeClass}`}>
                {dateStr}
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block border ${statusMeta.bg} ${statusMeta.text} ${statusMeta.border}`}
              >
                {statusMeta.label}
              </span>
            </div>
          </div>

          {/* Row 2: Time range & Member count */}
          <div className="flex items-center gap-2 text-xs text-slate-500 pt-0.5">
            <span className="flex items-center gap-1 font-semibold text-slate-700">
              <Clock className="w-3.5 h-3.5 text-brand-600" />
              {timeRange}
            </span>
          </div>

          {/* Row 3: Note Input */}
          <div className="flex items-center gap-1.5 pt-0.5">
            <StickyNote className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <input
              type="text"
              value={note}
              disabled={isReadOnly}
              onChange={(e) => handleNoteChange(e.target.value)}
              placeholder="Thêm ghi chú"
              className={
                isReadOnly
                  ? 'w-full text-[11px] text-slate-500 bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 cursor-not-allowed italic font-medium'
                  : 'w-full text-[11px] text-slate-700 bg-amber-50/60 border border-amber-200/80 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-brand-500 transition placeholder:italic font-medium'
              }
            />
          </div>
        </div>
      </DialogHeader>

      {/* Scrollable Content */}
      <DialogContent>
        {/* Section 1: Sân Thi Đấu */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <LayoutGrid className="w-3.5 h-3.5 text-brand-600" /> Sân Thi Đấu
            </span>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500 font-medium">
                {(session.courts || []).length} sân
              </span>
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => setIsAddCourtOpen(!isAddCourtOpen)}
                  className="text-[11px] font-bold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-2.5 py-1 rounded-lg transition active:scale-95 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Thêm sân
                </button>
              )}
            </div>
          </div>

          {/* Inline Add Court Form */}
          {isAddCourtOpen && !isReadOnly && (
            <div className="bg-slate-50 p-2.5 rounded-xl border border-brand-200 space-y-2 animate-in fade-in">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-1">
                  Chọn hoặc nhập tên sân:
                </label>
                <input
                  type="text"
                  list="availableCourtsList"
                  value={newCourtName}
                  onChange={(e) => setNewCourtName(e.target.value)}
                  placeholder="Gõ hoặc chọn sân..."
                  autoFocus
                  className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg p-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
                <datalist id="availableCourtsList">
                  {availableCourtsToAdd.map((c) => (
                    <option key={c.id} value={c.courtName}>
                      {c.courtName} ({formatVND(c.pricePerHour)}/h)
                    </option>
                  ))}
                </datalist>
              </div>
              <div className="flex justify-end gap-1.5 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddCourtOpen(false)}
                  className="px-2.5 py-1 text-xs"
                >
                  Hủy
                </Button>
                <Button
                  size="sm"
                  onClick={handleConfirmAddCourt}
                  className="px-3 py-1 text-xs bg-brand-600 hover:bg-brand-700 text-white"
                >
                  Xác nhận thêm
                </Button>
              </div>
            </div>
          )}

          {/* List of Courts in this session */}
          <div className="space-y-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100">
            {(session.courts || []).map((c, courtIdx) => (
              <div
                key={c.id || courtIdx}
                className="flex justify-between items-center bg-white p-2 rounded-xl border border-slate-200/80 gap-2"
              >
                <div className="min-w-0 flex-1">
                  <span className="font-extrabold text-slate-900 text-xs block truncate">
                    {c.courtName}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    Tổng tiền: {formatVND(computedCourts[courtIdx]?.totalCourtFee ?? c.totalCourtFee)}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isReadOnly ? (
                    <span className="text-[11px] font-bold text-slate-700">
                      {formatVND(c.pricePerHour)}/h
                    </span>
                  ) : (
                    <div className="relative flex items-center w-28">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={getCourtRateStr(courtIdx)}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => handleCourtRateChange(courtIdx, e.target.value)}
                        onBlur={() => handleCourtRateBlur(courtIdx)}
                        className="w-full bg-white text-slate-800 font-extrabold text-right pl-1.5 pr-7 py-0.5 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 shadow-inner text-xs transition"
                      />
                      <span className="absolute right-1 text-[10px] font-bold text-slate-400 pointer-events-none select-none">
                        đ/h
                      </span>
                    </div>
                  )}

                  {!isReadOnly && (session.courts || []).length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCourt(courtIdx)}
                      className="w-6 h-6 rounded-md hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center transition"
                      title="Gỡ sân"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: Cầu Đã Dùng */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold uppercase tracking-wider text-[11px] text-slate-500 flex items-center gap-1.5">
              <Feather className="w-3.5 h-3.5 text-brand-600" />
              Cầu Đã Dùng
            </span>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500 font-medium">
                {totalShuttlesCount} quả
              </span>
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => setIsAddShuttleOpen(!isAddShuttleOpen)}
                  className="text-[11px] font-bold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-2.5 py-1 rounded-lg transition active:scale-95 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Thêm cầu
                </button>
              )}
            </div>
          </div>

          {/* Inline Add Shuttle Form */}
          {isAddShuttleOpen && !isReadOnly && (
            <div className="bg-slate-50 p-2.5 rounded-xl border border-brand-200 space-y-2 animate-in fade-in">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">
                    Loại cầu (chọn hoặc gõ):
                  </label>
                  <input
                    type="text"
                    list="shuttleDatalist"
                    value={newShuttleName}
                    onChange={(e) => setNewShuttleName(e.target.value)}
                    placeholder="Gõ hoặc chọn..."
                    autoFocus
                    className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg p-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                  <datalist id="shuttleDatalist">
                    {(shuttles || []).map((s) => (
                      <option key={s.id} value={s.shuttleName}>
                        {s.shuttleName} {s.remainingQuantity <= 0 ? '(HẾT HÀNG - Tồn: 0)' : `(Kho: ${s.remainingQuantity} | ${formatVND(s.pieceSellPrice)}/quả)`}
                      </option>
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">
                    Số quả:
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={newShuttleQty}
                    onChange={(e) => setNewShuttleQty(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg p-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-1.5 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddShuttleOpen(false)}
                  className="px-2.5 py-1 text-xs"
                >
                  Hủy
                </Button>
                <Button
                  size="sm"
                  onClick={handleConfirmAddShuttle}
                  className="px-3 py-1 text-xs bg-brand-600 hover:bg-brand-700 text-white"
                >
                  Xác nhận thêm
                </Button>
              </div>
            </div>
          )}

          {/* List of Shuttles Used */}
          <div className="space-y-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100 max-h-[128px] overflow-y-auto">
            {(session.shuttlesUsed || []).length === 0 ? (
              <div className="text-center py-2 text-slate-400 italic text-[11px]">
                Chưa sử dụng quả cầu nào
              </div>
            ) : (
              (session.shuttlesUsed || []).map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="flex justify-between items-center p-1.5 bg-white rounded-lg border border-slate-200/80 gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-slate-800 block text-xs truncate">
                      {item.shuttleName}
                    </span>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      {isReadOnly ? (
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200">
                          {item.quantity} quả
                        </span>
                      ) : (
                        <div className="flex items-center border border-slate-200 rounded-md bg-slate-50">
                          <button
                            type="button"
                            onClick={() => handleShuttleQtyDelta(idx, -1)}
                            className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-800 font-bold active:scale-90"
                          >
                            -
                          </button>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={getShuttleQty(idx)}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => handleShuttleQtyChange(idx, e.target.value)}
                            onBlur={() => handleShuttleQtyBlur(idx)}
                            className="w-8 min-w-[32px] text-center font-bold text-xs bg-transparent border-x border-slate-200 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleShuttleQtyDelta(idx, 1)}
                            className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-800 font-bold active:scale-90"
                          >
                            +
                          </button>
                        </div>
                      )}
                      <span className="text-[10px] text-slate-400">×</span>
                      {isReadOnly ? (
                        <span className="text-[10px] text-slate-600 font-semibold">
                          {formatVND(item.pricePerPiece)}
                        </span>
                      ) : (
                        <div className="relative flex items-center w-28">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={getShuttlePriceStr(idx)}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => handleShuttlePriceChange(idx, e.target.value)}
                            onBlur={() => handleShuttlePriceBlur(idx)}
                            className="w-full bg-white text-slate-800 font-extrabold text-right pl-1.5 pr-7 py-0.5 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 shadow-inner text-xs transition"
                          />
                          <span className="absolute right-1 text-[10px] font-bold text-slate-400 pointer-events-none select-none">
                            đ
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-extrabold text-xs text-brand-700">
                      {formatVND(computedShuttles[idx]?.totalPrice ?? item.totalPrice)}
                    </span>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => handleRemoveShuttle(idx)}
                        className="w-6 h-6 rounded-md hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center transition"
                        title="Xóa loại cầu"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Section: Thành Viên */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold uppercase tracking-wider text-[11px] text-slate-500 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-brand-600" />
              Thành Viên
            </span>

            <div className="flex items-center gap-1.5 flex-wrap justify-end">
              <span className="text-xs text-slate-500 font-medium">
                {totalMembersCount} người
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md border transition-colors ${
                  paidMembersCount === totalMembersCount && totalMembersCount > 0
                    ? 'bg-emerald-100/90 text-emerald-800 border-emerald-200/80'
                    : 'bg-amber-100/90 text-amber-800 border-amber-200/80'
                }`}
              >
                {paidMembersCount}/{totalMembersCount} đã trả
              </span>

              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => setIsAddMemberOpen(!isAddMemberOpen)}
                  className="text-[11px] font-bold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-2.5 py-1 rounded-lg transition active:scale-95 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Thêm người
                </button>
              )}
            </div>
          </div>

          {/* Inline Add Member Form */}
          {isAddMemberOpen && !isReadOnly && (
            <div className="bg-slate-50 p-2.5 rounded-xl border border-brand-200 space-y-2 animate-in fade-in">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-1">
                  Tên thành viên (chọn hoặc tự nhập):
                </label>
                <input
                  type="text"
                  list="clubMembersDatalist"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder="Gõ hoặc chọn thành viên..."
                  autoFocus
                  className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg p-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
                <datalist id="clubMembersDatalist">
                  {availableMembersToAdd.map((m) => (
                    <option key={m.id} value={m.fullName} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-1">
                  Ghi chú ban đầu (tùy chọn):
                </label>
                <input
                  type="text"
                  value={newMemberNote}
                  onChange={(e) => setNewMemberNote(e.target.value)}
                  placeholder="Ví dụ: Đi muộn 15p..."
                  className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg p-1.5 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>
              <div className="flex justify-end gap-1.5 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddMemberOpen(false)}
                  className="px-2.5 py-1 text-xs"
                >
                  Hủy
                </Button>
                <Button
                  size="sm"
                  onClick={handleConfirmAddMember}
                  className="px-3 py-1 text-xs bg-brand-600 hover:bg-brand-700 text-white"
                >
                  Xác nhận thêm
                </Button>
              </div>
            </div>
          )}

          {/* List of Members */}
          <div className="space-y-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100 max-h-[220px] overflow-y-auto">
            {(session.members || []).length === 0 ? (
              <div className="text-center py-2 text-slate-400 italic text-[11px]">
                Chưa có thành viên nào trong phiên này
              </div>
            ) : (
              (session.members || []).map((member, idx) => (
                <div
                  key={member.id || idx}
                  className="flex justify-between items-center bg-white p-2 rounded-xl border border-slate-200/80 gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-slate-900 text-xs truncate">
                        {member.fullName}
                      </span>
                      {getMemberIsManual(idx) && (
                        <span
                          className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 border border-amber-200/80 shrink-0"
                          title="Đã chỉnh sửa số tiền thủ công"
                        >
                          <Edit3 className="w-2.5 h-2.5" /> Sửa tay
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      {isReadOnly ? (
                        <span className="text-[10px] text-slate-400 italic truncate block">
                          {member.note || 'Không có ghi chú'}
                        </span>
                      ) : (
                        <div className="relative flex items-center w-full max-w-[200px]">
                          <input
                            type="text"
                            value={getMemberNote(idx)}
                            placeholder="Ghi chú"
                            onChange={(e) => handleMemberNoteChange(idx, e.target.value)}
                            className="w-full bg-slate-50 hover:bg-white focus:bg-white text-slate-700 text-[10px] font-medium pl-1.5 pr-2 py-0.5 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 placeholder:italic transition"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Amount Input / Display */}
                    {isReadOnly ? (
                      <span className="font-extrabold text-xs text-brand-700">
                        {formatVND(getMemberAmount(idx))}
                      </span>
                    ) : (
                      <div className="relative flex items-center w-24">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={getMemberAmountStr(idx)}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => handleMemberAmountChange(idx, e.target.value)}
                          onBlur={() => handleMemberAmountBlur(idx)}
                          className={`w-full text-right font-extrabold text-xs py-0.5 pl-1 pr-4 rounded border transition shadow-inner ${
                            getMemberIsManual(idx)
                              ? 'bg-amber-50/80 border-amber-300 text-amber-900 focus:outline-none focus:ring-1 focus:ring-amber-500'
                              : 'bg-white border-slate-200 text-brand-700 focus:outline-none focus:ring-1 focus:ring-brand-500'
                          }`}
                          title={
                            getMemberIsManual(idx)
                              ? 'Đã chỉnh sửa thủ công'
                              : 'Đang tự động chia đều (làm tròn lên 1.000đ)'
                          }
                        />
                        <span className="absolute right-1 text-[9px] font-bold text-slate-400 pointer-events-none select-none">
                          đ
                        </span>
                      </div>
                    )}

                    {isReadOnly ? (
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          getMemberIsPaid(idx)
                            ? 'bg-emerald-100/90 text-emerald-800 border border-emerald-200/80'
                            : 'bg-amber-100/90 text-amber-800 border border-amber-200/80'
                        }`}
                      >
                        {getMemberIsPaid(idx) ? 'Đã trả' : 'Chưa trả'}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleToggleMemberPaid(idx)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition active:scale-95 ${
                          getMemberIsPaid(idx)
                            ? 'bg-emerald-100/90 text-emerald-800 border border-emerald-200/80'
                            : 'bg-amber-100/90 text-amber-800 border border-amber-200/80'
                        }`}
                      >
                        {getMemberIsPaid(idx) ? 'Đã trả' : 'Chưa trả'}
                      </button>
                    )}

                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => removeMemberFromSession(session.id, idx)}
                        className="w-6 h-6 rounded-md hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center transition"
                        title="Gỡ thành viên"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Settlement Validation Gate Notice */}
          {totalMembersCount > 0 && (
            <div className="space-y-1.5 pt-0.5">
              {diff < 0 ? (
                <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-800 animate-in fade-in">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="flex-1 text-xs">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-bold text-rose-900">
                        Tổng thu chưa đủ hóa đơn!
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="font-extrabold text-rose-700 bg-rose-100 px-2 py-0.5 rounded border border-rose-200">
                          Thiếu -{formatVND(Math.abs(diff))}
                        </span>
                        {!isReadOnly && (
                          <button
                            type="button"
                            onClick={handleResetSplit}
                            className="text-[10px] font-bold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 px-2 py-0.5 rounded transition active:scale-95 flex items-center gap-1 shadow-xs"
                            title="Bỏ sửa tay và chia đều lại từ đầu"
                          >
                            <RotateCcw className="w-2.5 h-2.5 text-amber-600" />
                            <span>Chia đều lại</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-[11px] text-rose-700/90 mt-0.5">
                      Tổng dự thu là <strong>{formatVND(totalAllocated)}</strong>, còn thiếu <strong>{formatVND(Math.abs(diff))}</strong> so với tổng chi phí ({formatVND(computedGrandTotal)}). Vui lòng điều chỉnh lại tiền thành viên.
                    </p>
                  </div>
                </div>
              ) : diff > 0 ? (
                <div className="p-2 bg-emerald-50/80 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-900 animate-in fade-in">
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="text-[11px] text-emerald-800">
                      Tổng dự thu: <strong className="text-emerald-950 font-bold">{formatVND(totalAllocated)}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-300/80 flex items-center gap-1">
                      Dôi dư: +{formatVND(diff)}
                    </span>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={handleResetSplit}
                        className="text-[10px] font-bold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 px-2 py-0.5 rounded transition active:scale-95 flex items-center gap-1 shadow-xs"
                        title="Bỏ sửa tay và chia đều lại từ đầu"
                      >
                        <RotateCcw className="w-2.5 h-2.5 text-amber-600" />
                        <span>Chia đều lại</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs text-slate-700">
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                    <span className="text-[11px] text-slate-700">
                      Tổng dự thu: <strong className="text-slate-900 font-bold">{formatVND(totalAllocated)}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-bold text-slate-600 bg-slate-200/80 px-2 py-0.5 rounded-md">
                      Khớp 100% hóa đơn
                    </span>
                    {!isReadOnly && hasAnyManual && (
                      <button
                        type="button"
                        onClick={handleResetSplit}
                        className="text-[10px] font-bold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 px-2 py-0.5 rounded transition active:scale-95 flex items-center gap-1 shadow-xs"
                        title="Bỏ sửa tay và chia đều lại từ đầu"
                      >
                        <RotateCcw className="w-2.5 h-2.5 text-amber-600" />
                        <span>Chia đều lại</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Cost Breakdown Card */}
        <div className="bg-gradient-to-br from-emerald-50/90 via-teal-50/60 to-emerald-50/40 p-3.5 rounded-2xl border border-emerald-200/90 shadow-sm space-y-2.5">
          <div className="flex justify-between items-center pb-2 border-b border-emerald-200/70">
            <span className="text-emerald-950 font-bold text-xs flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-brand-600" />
              Tổng hóa đơn:
            </span>
            <span className="text-base font-black text-brand-700">
              {formatVND(computedGrandTotal)}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-[11px]">
            <div className="bg-white/80 p-2 rounded-xl border border-emerald-100">
              <span className="text-slate-400 block text-[10px] font-medium">Tiền sân ({(session.courts || []).length} sân):</span>
              <span className="font-extrabold text-slate-800">
                {formatVND(computedTotalCourtFee)}
              </span>
            </div>

            <div className="bg-white/80 p-2 rounded-xl border border-emerald-100">
              <span className="text-slate-400 block text-[10px] font-medium">Tiền cầu:</span>
              <span className="font-extrabold text-emerald-700">
                {formatVND(computedTotalShuttlecockFee)}
              </span>
            </div>

            <div className="bg-white/80 p-2 rounded-xl border border-emerald-100">
              <span className="text-slate-400 block text-[10px] font-medium">Dịch vụ / Nước:</span>
              <div className="relative flex items-center mt-0.5">
                <input
                  type="text"
                  inputMode="numeric"
                  value={serviceFeeStr}
                  disabled={isReadOnly}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => handleServiceFeeChange(e.target.value)}
                  onBlur={handleServiceFeeBlur}
                  className={
                    isReadOnly
                      ? 'w-full bg-slate-100 border border-slate-200 text-slate-500 font-extrabold text-right pl-1.5 pr-4 py-0.5 rounded cursor-not-allowed text-xs'
                      : 'w-full bg-white text-slate-800 font-extrabold text-right pl-1.5 pr-4 py-0.5 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 shadow-inner text-xs transition'
                  }
                />
                <span className="absolute right-1 text-[10px] font-bold text-slate-400 pointer-events-none select-none">
                  đ
                </span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>

      {/* Footer Controllers */}
      <DialogFooter>
        {!showCancelConfirm && !showDeleteConfirm ? (
          <div className="flex items-center gap-2">
            {!isReadOnly && (session.status === 'UPCOMING' || session.status === 'READY') && (
              <Button
                variant="destructive"
                onClick={() => setShowCancelConfirm(true)}
                className="px-3.5 py-2.5 text-xs flex items-center justify-center gap-1.5"
              >
                <span>Hủy</span>
              </Button>
            )}

            {!isReadOnly && (
              <Button
                onClick={handleSaveDetail}
                disabled={!isDirty || isSubmitting || (totalMembersCount > 0 && diff < 0)}
                className={
                  isDirty && !isSubmitting && !(totalMembersCount > 0 && diff < 0)
                    ? 'px-3.5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/25 flex items-center justify-center gap-1.5'
                    : 'px-3.5 py-2.5 bg-slate-200 text-slate-400 text-xs font-bold cursor-not-allowed'
                }
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Đang lưu...' : 'Lưu'}</span>
              </Button>
            )}

            {!isReadOnly ? (
              session.status === 'UPCOMING' ? (
                <Button
                  variant="secondary"
                  onClick={closeSessionDetail}
                  className="flex-1 py-2.5 text-xs font-bold"
                >
                  Đóng
                </Button>
              ) : session.status === 'WAITING_PAYMENT' ? (
                <Button
                  onClick={() => setShowSettlementConfirm(true)}
                  disabled={diff < 0 || isSubmitting}
                  className={`flex-1 py-2.5 text-xs font-bold text-white shadow-md flex items-center justify-center gap-1.5 ${
                    diff < 0 || isSubmitting
                      ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                      : 'bg-brand-600 hover:bg-brand-700 shadow-brand-500/25'
                  }`}
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Xác nhận quyết toán</span>
                </Button>
              ) : (
                <Button
                  onClick={() => transitionSessionStatus(session.id)}
                  className={`flex-1 py-2.5 text-xs font-bold text-white shadow-md flex items-center justify-center gap-1.5 ${
                    session.status === 'IN_PROGRESS'
                      ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/20'
                      : 'bg-brand-600 hover:bg-brand-700 shadow-brand-500/25'
                  }`}
                >
                  {session.status === 'IN_PROGRESS' ? (
                    <>
                      <Flag className="w-3.5 h-3.5" />
                      <span>Kết thúc & tính tiền</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Bắt đầu đánh</span>
                    </>
                  )}
                </Button>
              )
            ) : (
              <div className="flex items-center gap-2 flex-1">
                {session.status === 'CANCELLED' && (
                  <Button
                    variant="destructive"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="py-2.5 px-3.5 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa phiên</span>
                  </Button>
                )}
                <Button
                  variant="secondary"
                  onClick={closeSessionDetail}
                  className="flex-1 py-2.5 text-xs font-bold"
                >
                  Đóng
                </Button>
              </div>
            )}
          </div>
        ) : showDeleteConfirm ? (
          <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl space-y-2">
            <div className="flex items-start gap-2 text-rose-700">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold text-rose-900 leading-snug">
                  Xác nhận xóa phiên đánh đã hủy?
                </p>
                <p className="text-[11px] text-rose-700/90 leading-snug mt-0.5">
                  Bạn có chắc muốn xóa vĩnh viễn phiên tại {courtsDisplay}? Thao tác này không thể hoàn tác.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-3 py-1.5 text-xs"
              >
                Không xóa
              </Button>
              <Button
                variant="destructiveSolid"
                size="sm"
                onClick={async () => {
                  await deleteSession(session.id);
                  closeSessionDetail();
                }}
                className="px-3.5 py-1.5 text-xs"
              >
                Xác nhận xóa
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl space-y-2">
            <div className="flex items-start gap-2 text-rose-700">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold text-rose-900 leading-snug">
                  Xác nhận hủy phiên đánh này?
                </p>
                <p className="text-[11px] text-rose-700/90 leading-snug mt-0.5">
                  Bạn có chắc muốn hủy phiên tại {courtsDisplay}? Phiên sẽ chuyển sang trạng thái Đã hủy.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCancelConfirm(false)}
                className="px-3 py-1.5 text-xs"
              >
                Không hủy
              </Button>
              <Button
                variant="destructiveSolid"
                size="sm"
                onClick={() => cancelSession(session.id)}
                className="px-3.5 py-1.5 text-xs"
              >
                Xác nhận hủy
              </Button>
            </div>
          </div>
        )}
      </DialogFooter>
    </Dialog>

    {/* Dialog xác nhận quyết toán */}
    <Dialog
      isOpen={showSettlementConfirm}
      onClose={() => !isSubmitting && setShowSettlementConfirm(false)}
      maxWidth="sm:max-w-[380px]"
    >
      <DialogHeader onClose={() => !isSubmitting && setShowSettlementConfirm(false)}>
        <div className="flex items-center gap-2.5 pr-8">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100 shadow-sm">
            <CheckCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 text-sm">
              Xác nhận quyết toán
            </h3>
            <span className="text-[10px] font-semibold text-slate-400">
              Chốt hóa đơn & hoàn tất buổi chơi
            </span>
          </div>
        </div>
      </DialogHeader>

      <DialogContent className="p-4 space-y-3 text-xs">
        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
          <div className="flex justify-between items-center text-slate-600">
            <span>Thời gian:</span>
            <span className="font-bold text-slate-800">{timeRange} ({dateStr})</span>
          </div>
          <div className="flex justify-between items-center text-slate-600">
            <span>Số người tham gia:</span>
            <span className="font-bold text-slate-800">{totalMembersCount} người</span>
          </div>
          <div className="h-px bg-slate-200/80 my-1" />
          <div className="flex justify-between items-center">
            <span className="font-bold text-slate-700">Tổng hóa đơn:</span>
            <span className="font-black text-sm text-emerald-600">
              {formatVND(computedGrandTotal)}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-2 p-2.5 bg-amber-50 border border-amber-200/80 rounded-xl text-amber-900 text-[11px] leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            Sau khi xác nhận, buổi chơi sẽ chuyển sang trạng thái <b>Đã xong</b>.
          </span>
        </div>
      </DialogContent>

      <DialogFooter className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowSettlementConfirm(false)}
          disabled={isSubmitting}
          className="px-3.5 py-2 text-xs font-semibold"
        >
          Quay lại
        </Button>
        <Button
          size="sm"
          onClick={async () => {
            await handleConfirmSettlement();
            setShowSettlementConfirm(false);
          }}
          disabled={isSubmitting}
          className="px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center gap-1.5"
        >
          <CheckCheck className="w-3.5 h-3.5" />
          <span>{isSubmitting ? 'Đang quyết toán...' : 'Đồng ý quyết toán'}</span>
        </Button>
      </DialogFooter>
    </Dialog>
  </>
  );
};
