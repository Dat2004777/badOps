import React, { useState, useEffect } from 'react';
import { CalendarPlus, Plus, X } from 'lucide-react';
import { Dialog, DialogHeader, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useBadOps } from '@/context/BadOpsContext';
import { formatVND } from '@/utils/formatters';

export const NewPlaySessionModal: React.FC = () => {
  const {
    isNewSessionModalOpen,
    closeNewSessionModal,
    courts,
    members: clubMembers,
    createSession,
  } = useBadOps();

  const [courtName, setCourtName] = useState('');
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('20:00');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');

  const [memberInput, setMemberInput] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  useEffect(() => {
    if (isNewSessionModalOpen) {
      setCourtName(courts[0]?.courtName || '');
      setStartTime('18:00');
      setEndTime('20:00');
      setDate(new Date().toISOString().split('T')[0]);
      setNote('');
      setMemberInput('');
      setSelectedMembers(clubMembers.slice(0, 4).map((m) => m.fullName));
    }
  }, [isNewSessionModalOpen, courts, clubMembers]);

  // Calculate estimated court fee
  const court = courts.find(
    (c) => c.courtName.toLowerCase() === courtName.toLowerCase().trim()
  );
  const rate = court ? court.pricePerHour : 120000;
  const [sH, sM] = startTime.split(':').map(Number);
  const [eH, eM] = endTime.split(':').map(Number);
  let dur = eH + eM / 60 - (sH + sM / 60);
  if (dur <= 0) dur = 2;
  const estimatedCourtFee = Math.round(rate * dur);

  const handleAddMemberTag = () => {
    const val = memberInput.trim();
    if (!val) return;
    if (selectedMembers.some((m) => m.toLowerCase() === val.toLowerCase())) {
      setMemberInput('');
      return;
    }
    setSelectedMembers((prev) => [...prev, val]);
    setMemberInput('');
  };

  const handleRemoveMemberTag = (index: number) => {
    setSelectedMembers((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = () => {
    if (!courtName.trim()) return;
    createSession({
      courtName: courtName.trim(),
      date,
      startTime,
      endTime,
      note: note.trim(),
      memberNames: selectedMembers,
    });
  };

  const availableClubMembers = clubMembers.filter(
    (cm) => !selectedMembers.some((sm) => sm.toLowerCase() === cm.fullName.toLowerCase())
  );

  return (
    <Dialog isOpen={isNewSessionModalOpen} onClose={closeNewSessionModal} maxWidth="sm:max-w-[380px]">
      <DialogHeader onClose={closeNewSessionModal}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center text-sm font-bold">
            <CalendarPlus className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 text-sm">Đặt Lịch Đánh Mới</h3>
            <span className="text-[10px] font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full inline-block mt-0.5">
              Tạo phiên mới
            </span>
          </div>
        </div>
      </DialogHeader>

      <DialogContent>
        <div className="space-y-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Chọn Sân <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              list="newSessionCourtsDatalist"
              value={courtName}
              onChange={(e) => setCourtName(e.target.value)}
              placeholder="Chọn hoặc nhập tên sân..."
              autoFocus
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <datalist id="newSessionCourtsDatalist">
              {courts.map((c) => (
                <option key={c.id} value={c.courtName}>
                  {c.courtName} ({formatVND(c.pricePerHour)}/h)
                </option>
              ))}
            </datalist>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Giờ bắt đầu <span className="text-rose-500">*</span>
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Giờ kết thúc <span className="text-rose-500">*</span>
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Ngày đánh</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Ghi chú</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Giao lưu nội bộ..."
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block font-bold text-slate-700">Thành viên tham gia</label>
              <span className="text-[10px] text-brand-700 font-bold bg-brand-50 px-2 py-0.5 rounded-full border border-brand-200">
                {selectedMembers.length} người
              </span>
            </div>
            <div className="flex gap-1.5 mb-2">
              <input
                type="text"
                list="newSessionMembersDatalist"
                value={memberInput}
                onChange={(e) => setMemberInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddMemberTag();
                  }
                }}
                placeholder="Chọn hoặc nhập tên..."
                className="flex-1 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <datalist id="newSessionMembersDatalist">
                {availableClubMembers.map((m) => (
                  <option key={m.id} value={m.fullName} />
                ))}
              </datalist>
              <Button
                type="button"
                onClick={handleAddMemberTag}
                className="px-3 py-2 text-xs flex items-center gap-1 bg-brand-600 hover:bg-brand-700 text-white shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm</span>
              </Button>
            </div>

            <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200 min-h-[52px] max-h-28 overflow-y-auto">
              {selectedMembers.length === 0 ? (
                <span className="text-[11px] text-slate-400 italic py-1">
                  Chưa chọn thành viên nào
                </span>
              ) : (
                selectedMembers.map((name, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-brand-200 text-slate-800 text-xs font-semibold shadow-sm"
                  >
                    {name}
                    <button
                      type="button"
                      onClick={() => handleRemoveMemberTag(idx)}
                      className="w-3.5 h-3.5 rounded-full hover:bg-rose-100 text-slate-400 hover:text-rose-600 flex items-center justify-center transition"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>

          <div className="bg-brand-50/70 p-2.5 rounded-xl border border-brand-200 text-[11px] space-y-1">
            <div className="flex justify-between">
              <span className="text-brand-800">Tiền sân ước tính:</span>
              <strong className="text-brand-700">{formatVND(estimatedCourtFee)}</strong>
            </div>
          </div>
        </div>
      </DialogContent>

      <DialogFooter>
        <Button
          onClick={handleSave}
          disabled={!courtName.trim()}
          className="w-full py-2.5 text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-500/25"
        >
          Lưu Phiên Đánh
        </Button>
      </DialogFooter>
    </Dialog>
  );
};
