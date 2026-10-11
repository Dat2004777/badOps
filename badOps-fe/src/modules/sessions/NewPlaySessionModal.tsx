import React, { useState, useEffect } from 'react';
import {
  Clock,
  Users,
  StickyNote,
  Receipt,
  Flame,
  Plus,
  Trash2,
  LayoutGrid,
  CalendarPlus,
} from 'lucide-react';
import { Dialog, DialogHeader, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useBadOps } from '@/context/BadOpsContext';
import { cleanNumber, formatVND } from '@/utils/formatters';

interface SelectedCourtItem {
  _uid?: string;
  courtId: number;
  courtName: string;
  pricePerHour: number;
}

interface SelectedShuttleItem {
  _uid?: string;
  shuttleId: number;
  shuttleName: string;
  quantity: number;
  pricePerPiece: number;
}

interface SelectedMemberItem {
  memberId?: number;
  guestName?: string;
  fullName: string;
  isPaid: boolean;
  note?: string;
}

export const NewPlaySessionModal: React.FC = () => {
  const {
    isNewSessionModalOpen,
    closeNewSessionModal,
    courts: clubCourts,
    members: clubMembers,
    shuttles,
    createSession,
    showToast,
  } = useBadOps();

  // Basic session details
  const [date, setDate] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  });
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('20:00');
  const [note, setNote] = useState('');
  const [serviceFeeStr, setServiceFeeStr] = useState('0');

  // Selected entities
  const [selectedCourts, setSelectedCourts] = useState<SelectedCourtItem[]>([]);
  const [selectedShuttles, setSelectedShuttles] = useState<SelectedShuttleItem[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<SelectedMemberItem[]>([]);

  // Inline forms state
  const [isAddCourtOpen, setIsAddCourtOpen] = useState(false);
  const [newCourtName, setNewCourtName] = useState('');
  const [newCourtRate, setNewCourtRate] = useState('120000');

  const [isAddShuttleOpen, setIsAddShuttleOpen] = useState(false);
  const [newShuttleName, setNewShuttleName] = useState('');
  const [newShuttleQty, setNewShuttleQty] = useState('1');

  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberNote, setNewMemberNote] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize modal state on open
  useEffect(() => {
    if (isNewSessionModalOpen) {
      const now = new Date();
      const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      setDate(localDate);
      setStartTime('18:00');
      setEndTime('20:00');
      setNote('');
      setServiceFeeStr('0');
      setIsSubmitting(false);

      // Default court: first active court if exists
      if (clubCourts.length > 0) {
        setSelectedCourts([
          {
            _uid: `court-${Date.now()}-${Math.random()}`,
            courtId: clubCourts[0].id,
            courtName: clubCourts[0].courtName,
            pricePerHour: clubCourts[0].pricePerHour,
          },
        ]);
      } else {
        setSelectedCourts([]);
      }

      // Default shuttles: empty
      setSelectedShuttles([]);

      // Default members: distinct club members (up to 4)
      const seen = new Set<number>();
      const initialMembers: SelectedMemberItem[] = [];
      for (const m of clubMembers) {
        if (!seen.has(m.id)) {
          seen.add(m.id);
          initialMembers.push({
            memberId: m.id,
            fullName: m.fullName,
            isPaid: false,
            note: '',
          });
          if (initialMembers.length >= 4) break;
        }
      }
      setSelectedMembers(initialMembers);

      // Reset inline forms
      setIsAddCourtOpen(false);
      setNewCourtName('');
      setNewCourtRate('120000');
      setIsAddShuttleOpen(false);
      setNewShuttleName('');
      setNewShuttleQty('1');
      setIsAddMemberOpen(false);
      setNewMemberName('');
      setNewMemberNote('');
    }
  }, [isNewSessionModalOpen, clubCourts, clubMembers]);

  // Duration in hours (hỗ trợ qua đêm)
  const [sH, sM] = startTime.split(':').map(Number);
  const [eH, eM] = endTime.split(':').map(Number);
  let startMinutes = (sH || 0) * 60 + (sM || 0);
  let endMinutes = (eH || 0) * 60 + (eM || 0);
  if (endMinutes <= startMinutes) {
    endMinutes += 24 * 60; // Qua đêm sang ngày hôm sau
  }
  let dur = (endMinutes - startMinutes) / 60;
  if (isNaN(dur) || dur <= 0) dur = 2;

  // Financial totals
  const totalCourtFee = selectedCourts.reduce(
    (sum, c) => sum + Math.round(dur * c.pricePerHour),
    0
  );
  const totalShuttlecockFee = selectedShuttles.reduce(
    (sum, s) => sum + s.quantity * s.pricePerPiece,
    0
  );
  const totalServiceFee = cleanNumber(serviceFeeStr);
  const grandTotal = totalCourtFee + totalShuttlecockFee + totalServiceFee;

  const totalMembersCount = selectedMembers.length;
  const perMemberShare = totalMembersCount > 0 ? Math.ceil((grandTotal / totalMembersCount) / 1000) * 1000 : 0;
  const totalShuttlesCount = selectedShuttles.reduce((sum, item) => sum + item.quantity, 0);

  // Available options to add

  const availableClubMembers = clubMembers.filter(
    (cm) =>
      !selectedMembers.some(
        (sm) => sm.memberId === cm.id || sm.fullName.toLowerCase() === cm.fullName.toLowerCase()
      )
  );

  // Handlers for Courts
  const handleConfirmAddCourt = () => {
    const trimmed = newCourtName.trim();
    if (!trimmed) return;

    // Check if matching existing club court
    const matched = clubCourts.find(
      (c) => c.courtName.toLowerCase() === trimmed.toLowerCase()
    );

    const rate = cleanNumber(newCourtRate) || (matched ? matched.pricePerHour : 120000);

    if (matched) {
      if (selectedCourts.some((c) => c.courtId === matched.id)) return;
      setSelectedCourts((prev) => [
        ...prev,
        {
          _uid: `court-${Date.now()}-${Math.random()}`,
          courtId: matched.id,
          courtName: matched.courtName,
          pricePerHour: rate,
        },
      ]);
    } else {
      // Temporarily use negative timestamp as placeholder courtId; BadOpsContext will resolve/create it
      const tempId = -Date.now();
      setSelectedCourts((prev) => [
        ...prev,
        {
          _uid: `court-${Date.now()}-${Math.random()}`,
          courtId: tempId,
          courtName: trimmed,
          pricePerHour: rate,
        },
      ]);
    }

    setNewCourtName('');
    setNewCourtRate('120000');
    setIsAddCourtOpen(false);
  };

  const handleRemoveCourt = (index: number) => {
    setSelectedCourts((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateCourtRate = (index: number, newRate: number) => {
    setSelectedCourts((prev) =>
      prev.map((c, idx) => (idx === index ? { ...c, pricePerHour: newRate } : c))
    );
  };

  const handleUpdateCourtName = (index: number, newName: string) => {
    const trimmed = newName.trim();
    const matched = clubCourts.find(
      (c) => c.courtName.toLowerCase() === trimmed.toLowerCase()
    );
    setSelectedCourts((prev) =>
      prev.map((c, idx) => {
        if (idx !== index) return c;
        const fallbackCourtId = c.courtId < 0 ? c.courtId : -Date.now();
        return {
          ...c,
          courtId: matched ? matched.id : fallbackCourtId,
          courtName: newName,
          pricePerHour: matched ? matched.pricePerHour : c.pricePerHour,
        };
      })
    );
  };

  // Handlers for Shuttles
  const handleConfirmAddShuttle = () => {
    const trimmed = newShuttleName.trim();
    if (!trimmed) return;
    const shuttle = shuttles.find(
      (s) => s.shuttleName.toLowerCase() === trimmed.toLowerCase()
    );

    if (!shuttle) {
      showToast(`Loại cầu "${trimmed}" không tồn tại trong kho! Vui lòng lập phiếu nhập kho trước.`, 'error');
      return;
    }

    if (shuttle.remainingQuantity <= 0) {
      showToast(`Loại cầu "${shuttle.shuttleName}" đã hết hàng (tồn kho: 0 quả)! Không thể thêm.`, 'error');
      return;
    }

    const qty = parseInt(newShuttleQty, 10) || 1;
    const existing = selectedShuttles.find(
      (s) => s.shuttleId === shuttle.id || s.shuttleName.toLowerCase() === trimmed.toLowerCase()
    );
    const currentQty = existing ? existing.quantity : 0;

    if (currentQty + qty > shuttle.remainingQuantity) {
      showToast(
        `Kho chỉ còn ${shuttle.remainingQuantity} quả "${shuttle.shuttleName}" (đã chọn: ${currentQty}). Không đủ số lượng!`,
        'error'
      );
      return;
    }

    const shuttleId = shuttle.id;
    const sellPrice = shuttle.pieceSellPrice || 25000;

    const existingIndex = selectedShuttles.findIndex(
      (s) => s.shuttleId === shuttle.id || s.shuttleName.toLowerCase() === trimmed.toLowerCase()
    );

    if (existingIndex >= 0) {
      setSelectedShuttles((prev) =>
        prev.map((s, idx) =>
          idx === existingIndex ? { ...s, quantity: s.quantity + qty } : s
        )
      );
    } else {
      setSelectedShuttles((prev) => [
        ...prev,
        {
          _uid: `shuttle-${Date.now()}-${Math.random()}`,
          shuttleId,
          shuttleName: shuttle.shuttleName,
          quantity: qty,
          pricePerPiece: sellPrice,
        },
      ]);
    }

    setNewShuttleName('');
    setNewShuttleQty('1');
    setIsAddShuttleOpen(false);
  };

  const handleUpdateShuttleName = (index: number, newName: string) => {
    const trimmed = newName.trim();
    const matched = shuttles.find(
      (s) => s.shuttleName.toLowerCase() === trimmed.toLowerCase()
    );
    setSelectedShuttles((prev) =>
      prev.map((s, idx) => {
        if (idx !== index) return s;
        const fallbackShuttleId = s.shuttleId < 0 ? s.shuttleId : -Date.now();
        return {
          ...s,
          shuttleId: matched ? matched.id : fallbackShuttleId,
          shuttleName: newName,
          pricePerPiece: matched && matched.pieceSellPrice ? matched.pieceSellPrice : s.pricePerPiece,
        };
      })
    );
  };

  const handleChangeShuttleQty = (index: number, delta: number) => {
    const target = selectedShuttles[index];
    if (!target) return;
    if (delta > 0) {
      const dbShuttle = shuttles.find((s) => s.id === target.shuttleId || s.shuttleName.toLowerCase() === target.shuttleName.toLowerCase());
      if (dbShuttle && target.quantity + delta > dbShuttle.remainingQuantity) {
        showToast(`Kho chỉ còn tối đa ${dbShuttle.remainingQuantity} quả "${dbShuttle.shuttleName}"!`, 'error');
        return;
      }
    }
    setSelectedShuttles((prev) =>
      prev
        .map((s, idx) => {
          if (idx !== index) return s;
          const next = s.quantity + delta;
          return next > 0 ? { ...s, quantity: next } : null;
        })
        .filter(Boolean) as SelectedShuttleItem[]
    );
  };

  const handleSetShuttleQtyDirect = (index: number, qty: number) => {
    const target = selectedShuttles[index];
    if (!target) return;
    const dbShuttle = shuttles.find((s) => s.id === target.shuttleId || s.shuttleName.toLowerCase() === target.shuttleName.toLowerCase());
    let finalQty = Math.max(1, qty);
    if (dbShuttle && finalQty > dbShuttle.remainingQuantity) {
      showToast(`Kho chỉ còn tối đa ${dbShuttle.remainingQuantity} quả "${dbShuttle.shuttleName}"!`, 'error');
      finalQty = Math.max(1, dbShuttle.remainingQuantity);
    }
    setSelectedShuttles((prev) =>
      prev.map((s, idx) => (idx === index ? { ...s, quantity: finalQty } : s))
    );
  };

  const handleUpdateShuttleUnitPrice = (index: number, unitPrice: number) => {
    setSelectedShuttles((prev) =>
      prev.map((s, idx) => (idx === index ? { ...s, pricePerPiece: unitPrice } : s))
    );
  };

  const handleRemoveShuttle = (index: number) => {
    setSelectedShuttles((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Handlers for Members
  const handleConfirmAddMember = () => {
    const trimmed = newMemberName.trim();
    if (!trimmed) return;

    const matched = clubMembers.find(
      (m) => m.fullName.toLowerCase() === trimmed.toLowerCase()
    );

    if (matched) {
      if (selectedMembers.some((m) => m.memberId === matched.id)) return;
      setSelectedMembers((prev) => [
        ...prev,
        {
          memberId: matched.id,
          fullName: matched.fullName,
          isPaid: false,
          note: newMemberNote.trim() || undefined,
        },
      ]);
    } else {
      if (trimmed.length < 2) return;
      if (selectedMembers.some((m) => m.fullName.toLowerCase() === trimmed.toLowerCase())) return;
      setSelectedMembers((prev) => [
        ...prev,
        {
          guestName: trimmed,
          fullName: trimmed,
          isPaid: false,
          note: newMemberNote.trim() || undefined,
        },
      ]);
    }

    setNewMemberName('');
    setNewMemberNote('');
    setIsAddMemberOpen(false);
  };

  const handleToggleMemberPaid = (index: number) => {
    setSelectedMembers((prev) =>
      prev.map((m, idx) => (idx === index ? { ...m, isPaid: !m.isPaid } : m))
    );
  };

  const handleUpdateMemberNote = (index: number, noteVal: string) => {
    setSelectedMembers((prev) =>
      prev.map((m, idx) => (idx === index ? { ...m, note: noteVal } : m))
    );
  };

  const handleRemoveMember = (index: number) => {
    setSelectedMembers((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleServiceFeeChange = (val: string) => {
    const raw = cleanNumber(val);
    setServiceFeeStr(raw ? raw.toLocaleString('vi-VN') : '0');
  };

  const handleSave = async () => {
    if (selectedCourts.length === 0 || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await createSession({
        courts: selectedCourts,
        courtNames: selectedCourts.map((c) => c.courtName),
        date,
        startTime,
        endTime,
        note: note.trim() || undefined,
        totalServiceFee,
        members: selectedMembers.map((m) => ({
          memberId: m.memberId,
          guestName: m.guestName,
          fullName: m.fullName,
          isPaid: m.isPaid,
          note: m.note,
          amount: perMemberShare,
        })),
        shuttlesUsed: selectedShuttles,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog isOpen={isNewSessionModalOpen} onClose={closeNewSessionModal} maxWidth="sm:max-w-[420px]">
      {/* Header Modal - matching PlaySessionDetailModal */}
      <DialogHeader onClose={closeNewSessionModal}>
        <div className="space-y-2.5">
          {/* Title Row */}
          <div className="flex items-center gap-2.5 pr-8">
            <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center shrink-0 shadow-sm border border-brand-100">
              <CalendarPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm">
                Thêm Lịch Mới
              </h3>
              <span className="text-[10px] font-semibold text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded-full inline-block">
                Lên lịch buổi chơi
              </span>
            </div>
          </div>

          {/* Row 1: Date picker badge & Status badge */}
          <div className="flex justify-between items-center gap-2 pr-8">
            <div className="flex items-center gap-2 flex-wrap">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="text-[11px] font-bold px-2 py-0.5 rounded-md border bg-slate-100 border-slate-200 text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
              />
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block border bg-amber-50 text-amber-700 border-amber-200">
                Chờ bắt đầu
              </span>
            </div>
          </div>

          {/* Row 2: Time range & Member count */}
          <div className="flex items-center gap-2 text-xs text-slate-500 pt-0.5">
            <span className="flex items-center gap-1 font-semibold text-slate-700">
              <Clock className="w-3.5 h-3.5 text-brand-600 shrink-0" />
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
              <span className="text-slate-400">-</span>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </span>
          </div>

          {/* Row 3: Note Input */}
          <div className="flex items-center gap-1.5 pt-0.5">
            <StickyNote className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Thêm ghi chú buổi chơi..."
              className="w-full text-[11px] text-slate-700 bg-amber-50/60 border border-amber-200/80 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-brand-500 transition placeholder:italic font-medium"
            />
          </div>
        </div>
      </DialogHeader>

      <DialogContent>
        {/* Section 1: Sân Thi Đấu */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <LayoutGrid className="w-3.5 h-3.5 text-brand-600" /> Sân Thi Đấu
            </span>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500 font-medium">
                {selectedCourts.length} sân
              </span>
              <button
                type="button"
                onClick={() => setIsAddCourtOpen(!isAddCourtOpen)}
                className="text-[11px] font-bold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-2.5 py-1 rounded-lg transition active:scale-95 flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Thêm sân
              </button>
            </div>
          </div>

          {/* Inline Add Court Form */}
          {isAddCourtOpen && (
            <div className="bg-slate-50 p-2.5 rounded-xl border border-brand-200 space-y-2 animate-in fade-in">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-1">
                  Chọn hoặc nhập tên sân:
                </label>
                <input
                  type="text"
                  list="newPlaySessionCourtsDatalist"
                  value={newCourtName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewCourtName(val);
                    const matched = clubCourts.find(
                      (c) => c.courtName.toLowerCase() === val.toLowerCase().trim()
                    );
                    if (matched) {
                      setNewCourtRate(String(matched.pricePerHour));
                    }
                  }}
                  placeholder="Gõ hoặc chọn sân..."
                  autoFocus
                  className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg p-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
                <datalist id="newPlaySessionCourtsDatalist">
                  {clubCourts.map((c) => (
                    <option key={c.id} value={c.courtName}>
                      {c.courtName} ({formatVND(c.pricePerHour)}/h)
                    </option>
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-1">
                  Giá thuê sân / giờ (VNĐ):
                </label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cleanNumber(newCourtRate).toLocaleString('vi-VN')}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setNewCourtRate(e.target.value.replace(/[^\d]/g, ''))}
                    className="w-full bg-white text-slate-800 font-bold text-xs p-1.5 pr-6 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                  <span className="absolute right-2 text-[10px] font-bold text-slate-400 pointer-events-none">
                    đ
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-1.5 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsAddCourtOpen(false);
                    setNewCourtName('');
                  }}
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

          {/* List of Courts Added */}
          <datalist id="sessionAllCourtsDatalist">
            {clubCourts.map((c) => (
              <option key={c.id} value={c.courtName}>
                {c.courtName} ({formatVND(c.pricePerHour)}/h)
              </option>
            ))}
          </datalist>
          <div className="space-y-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100 max-h-[128px] overflow-y-auto">
            {selectedCourts.length === 0 ? (
              <div className="text-center py-2 text-rose-500 italic text-[11px] font-medium">
                Vui lòng thêm ít nhất 1 sân
              </div>
            ) : (
              selectedCourts.map((court, idx) => (
                <div
                  key={court._uid || court.courtId || idx}
                  className="flex justify-between items-center p-1.5 bg-white rounded-lg border border-slate-200/80 gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="relative">
                      <input
                        type="text"
                        list="sessionAllCourtsDatalist"
                        value={court.courtName}
                        onChange={(e) => handleUpdateCourtName(idx, e.target.value)}
                        placeholder="Tên sân..."
                        className="w-full bg-transparent font-bold text-slate-800 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-500 rounded px-1 -ml-1 border border-transparent focus:border-slate-200 transition truncate"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <div className="relative flex items-center w-28">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={court.pricePerHour.toLocaleString('vi-VN')}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => {
                            const raw = cleanNumber(e.target.value);
                            handleUpdateCourtRate(idx, raw);
                          }}
                          className="w-full bg-white text-slate-800 font-extrabold text-right pl-1.5 pr-7 py-0.5 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 shadow-inner text-xs transition"
                        />
                        <span className="absolute right-1 text-[10px] font-bold text-slate-400 pointer-events-none select-none">
                          đ/h
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-extrabold text-xs text-brand-700">
                      {formatVND(Math.round(dur * court.pricePerHour))}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCourt(idx)}
                      className="w-6 h-6 rounded-md hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center transition"
                      title="Xóa sân"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Section 2: Cầu Đã Dùng */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold uppercase tracking-wider text-[11px] text-slate-500 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-brand-600" />
              Cầu Đã Dùng
            </span>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500 font-medium">
                {totalShuttlesCount} quả
              </span>
              <button
                type="button"
                onClick={() => setIsAddShuttleOpen(!isAddShuttleOpen)}
                className="text-[11px] font-bold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-2.5 py-1 rounded-lg transition active:scale-95 flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Thêm cầu
              </button>
            </div>
          </div>

          {/* Inline Add Shuttle Form */}
          {isAddShuttleOpen && (
            <div className="bg-slate-50 p-2.5 rounded-xl border border-brand-200 space-y-2 animate-in fade-in">
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">
                    Chọn hoặc gõ loại cầu:
                  </label>
                  <input
                    type="text"
                    list="newPlaySessionShuttlesDatalist"
                    value={newShuttleName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewShuttleName(val);
                      const matched = shuttles.find(
                        (s) => s.shuttleName.toLowerCase() === val.toLowerCase().trim()
                      );
                      if (matched && matched.pieceSellPrice) {
                        // Keep price consistent if needed
                      }
                    }}
                    placeholder="Gõ hoặc chọn loại cầu..."
                    autoFocus
                    className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg p-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                  <datalist id="newPlaySessionShuttlesDatalist">
                    {shuttles
                      .filter((s) => s.status === 'IN_USE')
                      .map((s) => (
                        <option key={s.id} value={s.shuttleName}>
                          {s.shuttleName} {s.remainingQuantity <= 0 ? '(HẾT HÀNG - Tồn: 0)' : `(Kho: ${s.remainingQuantity} | ${formatVND(s.pieceSellPrice || 0)})`}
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
                    onChange={(e) => setNewShuttleQty(e.target.value.replace(/[^\d]/g, ''))}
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
          <datalist id="sessionAllShuttlesDatalist">
            {shuttles.map((s) => (
              <option key={s.id} value={s.shuttleName}>
                {s.shuttleName} {s.remainingQuantity <= 0 ? '(HẾT HÀNG - Tồn: 0)' : `(Kho: ${s.remainingQuantity} | ${formatVND(s.pieceSellPrice || 0)})`}
              </option>
            ))}
          </datalist>
          <div className="space-y-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100 max-h-[128px] overflow-y-auto">
            {selectedShuttles.length === 0 ? (
              <div className="text-center py-2 text-slate-400 italic text-[11px]">
                Chưa chọn quả cầu nào (có thể bổ sung sau)
              </div>
            ) : (
              selectedShuttles.map((item, idx) => (
                <div
                  key={item._uid || item.shuttleId || idx}
                  className="flex justify-between items-center p-1.5 bg-white rounded-lg border border-slate-200/80 gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="relative">
                      <input
                        type="text"
                        list="sessionAllShuttlesDatalist"
                        value={item.shuttleName}
                        onChange={(e) => handleUpdateShuttleName(idx, e.target.value)}
                        placeholder="Tên loại cầu..."
                        className="w-full bg-transparent font-bold text-slate-800 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-500 rounded px-1 -ml-1 border border-transparent focus:border-slate-200 transition truncate"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <div className="flex items-center border border-slate-200 rounded-md bg-slate-50">
                        <button
                          type="button"
                          onClick={() => handleChangeShuttleQty(idx, -1)}
                          className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-800 font-bold active:scale-90"
                        >
                          -
                        </button>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={item.quantity}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) =>
                            handleSetShuttleQtyDirect(idx, cleanNumber(e.target.value) || 1)
                          }
                          className="w-8 min-w-[32px] text-center font-bold text-xs bg-transparent border-x border-slate-200 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleChangeShuttleQty(idx, 1)}
                          className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-800 font-bold active:scale-90"
                        >
                          +
                        </button>
                      </div>

                      <span className="text-[10px] text-slate-400">×</span>

                      <div className="relative flex items-center w-28">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={item.pricePerPiece.toLocaleString('vi-VN')}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => {
                            const raw = cleanNumber(e.target.value);
                            handleUpdateShuttleUnitPrice(idx, raw);
                          }}
                          className="w-full bg-white text-slate-800 font-extrabold text-right pl-1.5 pr-7 py-0.5 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 shadow-inner text-xs transition"
                        />
                        <span className="absolute right-1 text-[10px] font-bold text-slate-400 pointer-events-none select-none">
                          đ
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-extrabold text-xs text-brand-700">
                      {formatVND(item.quantity * item.pricePerPiece)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveShuttle(idx)}
                      className="w-6 h-6 rounded-md hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center transition"
                      title="Xóa loại cầu"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Section 2: Thành Viên */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold uppercase tracking-wider text-[11px] text-slate-500 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-brand-600" />
              Thành Viên
            </span>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500 font-medium">
                {totalMembersCount} người
              </span>
              <button
                type="button"
                onClick={() => setIsAddMemberOpen(!isAddMemberOpen)}
                className="text-[11px] font-bold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-2.5 py-1 rounded-lg transition active:scale-95 flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Thêm thành viên
              </button>
            </div>
          </div>

          {/* Inline Add Member Form */}
          {isAddMemberOpen && (
            <div className="bg-slate-50 p-2.5 rounded-xl border border-brand-200 space-y-2 animate-in fade-in">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-1">
                  Chọn thành viên hoặc nhập tên khách:
                </label>
                <input
                  type="text"
                  list="newPlaySessionMembersDatalist"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder="Gõ hoặc chọn thành viên..."
                  autoFocus
                  className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg p-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
                <datalist id="newPlaySessionMembersDatalist">
                  {availableClubMembers.map((m) => (
                    <option key={m.id} value={m.fullName} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-1">
                  Ghi chú riêng (không bắt buộc):
                </label>
                <input
                  type="text"
                  value={newMemberNote}
                  onChange={(e) => setNewMemberNote(e.target.value)}
                  placeholder="Thêm ghi chú"
                  className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg p-1.5 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div className="flex justify-end gap-1.5 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsAddMemberOpen(false);
                    setNewMemberName('');
                    setNewMemberNote('');
                  }}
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
            {selectedMembers.length === 0 ? (
              <div className="text-center py-2 text-slate-400 italic text-[11px]">
                Chưa có thành viên nào (vui lòng thêm ít nhất 1 người)
              </div>
            ) : (
              selectedMembers.map((member, idx) => (
                <div
                  key={member.memberId || idx}
                  className="flex justify-between items-center bg-white p-2 rounded-xl border border-slate-200/80 gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-slate-900 text-xs block truncate">
                      {member.fullName}
                    </span>
                    <div className="flex items-center gap-1.5 mt-1">
                      <div className="relative flex items-center w-full max-w-[200px]">
                        <input
                          type="text"
                          value={member.note || ''}
                          placeholder="Thêm ghi chú"
                          onChange={(e) => handleUpdateMemberNote(idx, e.target.value)}
                          className="w-full bg-slate-50 hover:bg-white focus:bg-white text-slate-700 text-[10px] font-medium pl-1.5 pr-2 py-0.5 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 placeholder:italic transition"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-extrabold text-xs text-brand-700">
                      {formatVND(perMemberShare)}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleToggleMemberPaid(idx)}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition active:scale-95 ${
                        member.isPaid
                          ? 'bg-emerald-100/90 text-emerald-800 border border-emerald-200/80'
                          : 'bg-amber-100/90 text-amber-800 border border-amber-200/80'
                      }`}
                    >
                      {member.isPaid ? 'Đã trả' : 'Chưa trả'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveMember(idx)}
                      className="w-6 h-6 rounded-md hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center transition"
                      title="Gỡ thành viên"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Section 3: Cost Breakdown Card (Tổng hóa đơn) */}
        <div className="bg-gradient-to-br from-emerald-50/90 via-teal-50/60 to-emerald-50/40 p-3.5 rounded-2xl border border-emerald-200/90 shadow-sm space-y-2.5">
          <div className="flex justify-between items-center pb-2 border-b border-emerald-200/70">
            <span className="text-emerald-950 font-bold text-xs flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-brand-600" />
              Tổng hóa đơn:
            </span>
            <span className="text-base font-black text-brand-700">
              {formatVND(grandTotal)}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-[11px]">
            <div className="bg-white/80 p-2 rounded-xl border border-emerald-100">
              <span className="text-slate-400 block text-[10px] font-medium">
                Tiền sân ({selectedCourts.length} sân):
              </span>
              <span className="font-extrabold text-slate-800">
                {formatVND(totalCourtFee)}
              </span>
            </div>

            <div className="bg-white/80 p-2 rounded-xl border border-emerald-100">
              <span className="text-slate-400 block text-[10px] font-medium">Tiền cầu:</span>
              <span className="font-extrabold text-emerald-700">
                {formatVND(totalShuttlecockFee)}
              </span>
            </div>

            <div className="bg-white/80 p-2 rounded-xl border border-emerald-100">
              <span className="text-slate-400 block text-[10px] font-medium">Dịch vụ / Nước:</span>
              <div className="relative flex items-center mt-0.5">
                <input
                  type="text"
                  inputMode="numeric"
                  value={serviceFeeStr}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => handleServiceFeeChange(e.target.value)}
                  className="w-full bg-white text-slate-800 font-extrabold text-right pl-1.5 pr-4 py-0.5 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 shadow-inner text-xs transition"
                />
                <span className="absolute right-1 text-[10px] font-bold text-slate-400 pointer-events-none select-none">
                  đ
                </span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>

      <DialogFooter>
        <div className="flex gap-2 w-full">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={closeNewSessionModal}
            className="flex-1 py-2 text-xs font-semibold"
          >
            Hủy
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={selectedCourts.length === 0 || isSubmitting}
            className="flex-1 py-2 text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-500/25 disabled:opacity-50"
          >
            {isSubmitting ? 'Đang tạo...' : "Tạo Lịch Đánh"}
          </Button>
        </div>
      </DialogFooter>
    </Dialog>
  );
};
