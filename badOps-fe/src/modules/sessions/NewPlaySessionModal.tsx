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

  const [selectedCourts, setSelectedCourts] = useState<string[]>([]);
  const [courtInput, setCourtInput] = useState('');
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('20:00');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');

  const [memberInput, setMemberInput] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  useEffect(() => {
    if (isNewSessionModalOpen) {
      setSelectedCourts(courts.length > 0 ? [courts[0].courtName] : []);
      setCourtInput('');
      setStartTime('18:00');
      setEndTime('20:00');
      setDate(new Date().toISOString().split('T')[0]);
      setNote('');
      setMemberInput('');
      setSelectedMembers(clubMembers.slice(0, 4).map((m) => m.fullName));
    }
  }, [isNewSessionModalOpen, courts, clubMembers]);

  // Calculate estimated court fee for all selected courts
  const [sH, sM] = startTime.split(':').map(Number);
  const [eH, eM] = endTime.split(':').map(Number);
  let dur = eH + eM / 60 - (sH + sM / 60);
  if (dur <= 0) dur = 2;

  const totalHourlyRate = selectedCourts.reduce((sum, cName) => {
    const matched = courts.find(
      (c) => c.courtName.toLowerCase() === cName.toLowerCase().trim()
    );
    return sum + (matched ? matched.pricePerHour : 120000);
  }, 0);
  const estimatedCourtFee = Math.round(totalHourlyRate * dur);

  const handleAddCourtTag = (nameToAdd?: string) => {
    const val = (nameToAdd || courtInput).trim();
    if (!val) return;
    if (selectedCourts.some((c) => c.toLowerCase() === val.toLowerCase())) {
      setCourtInput('');
      return;
    }
    setSelectedCourts((prev) => [...prev, val]);
    setCourtInput('');
  };

  const handleRemoveCourtTag = (index: number) => {
    setSelectedCourts((prev) => prev.filter((_, idx) => idx !== index));
  };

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
    if (selectedCourts.length === 0) return;
    createSession({
      courtNames: selectedCourts,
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

  const availableCourtsToAdd = courts.filter(
    (c) => !selectedCourts.some((sc) => sc.toLowerCase() === c.courtName.toLowerCase())
  );

  return (
    <Dialog isOpen={isNewSessionModalOpen} onClose={closeNewSessionModal} maxWidth="sm:max-w-[420px]">
      <DialogHeader onClose={closeNewSessionModal}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center text-sm font-bold">
            <CalendarPlus className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 text-sm">Đặt Lịch Đánh Mới</h3>
            <span className="text-[10px] font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full inline-block mt-0.5">
              Tạo phiên mới ({selectedCourts.length} sân)
            </span>
          </div>
        </div>
      </DialogHeader>

      <DialogContent>
        <div className="space-y-3.5">
          {/* Multi-court Selector */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block font-bold text-slate-700 text-xs">
                Sân Đặt <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] text-brand-700 font-bold bg-brand-50 px-2 py-0.5 rounded-full border border-brand-200">
                {selectedCourts.length} sân đã chọn
              </span>
            </div>

            <div className="flex gap-1.5 mb-2">
              <input
                type="text"
                list="newSessionCourtsDatalist"
                value={courtInput}
                onChange={(e) => setCourtInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCourtTag();
                  }
                }}
                placeholder="Chọn hoặc nhập tên sân..."
                className="flex-1 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <datalist id="newSessionCourtsDatalist">
                {courts.map((c) => (
                  <option key={c.id} value={c.courtName}>
                    {c.courtName} ({formatVND(c.pricePerHour)}/h)
                  </option>
                ))}
              </datalist>
              <Button
                type="button"
                onClick={() => handleAddCourtTag()}
                className="px-3 py-2 text-xs flex items-center gap-1 bg-brand-600 hover:bg-brand-700 text-white shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm</span>
              </Button>
            </div>

            {/* Quick-add chips for existing courts */}
            {availableCourtsToAdd.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2 items-center">
                <span className="text-[10px] text-slate-400 font-medium mr-1">Gợi ý:</span>
                {availableCourtsToAdd.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleAddCourtTag(c.courtName)}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 hover:bg-brand-50 text-slate-600 hover:text-brand-700 border border-slate-200 hover:border-brand-300 font-medium transition flex items-center gap-1"
                  >
                    <Plus className="w-2.5 h-2.5" />
                    <span>{c.courtName}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Selected Court Tags */}
            <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200 min-h-[48px] max-h-28 overflow-y-auto">
              {selectedCourts.length === 0 ? (
                <span className="text-[11px] text-rose-500 italic py-1 font-medium">
                  Vui lòng thêm ít nhất 1 sân
                </span>
              ) : (
                selectedCourts.map((cName, idx) => {
                  const matched = courts.find(
                    (c) => c.courtName.toLowerCase() === cName.toLowerCase().trim()
                  );
                  const rate = matched ? matched.pricePerHour : 120000;
                  return (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-brand-200 text-slate-800 text-xs font-semibold shadow-sm"
                    >
                      <span>{cName}</span>
                      <span className="text-[10px] text-brand-600 font-normal">
                        ({formatVND(rate)}/h)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCourtTag(idx)}
                        className="w-3.5 h-3.5 rounded-full hover:bg-rose-100 text-slate-400 hover:text-rose-600 flex items-center justify-center transition"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  );
                })
              )}
            </div>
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
            <div className="flex justify-between items-center">
              <span className="text-brand-800">
                Tiền sân ước tính ({selectedCourts.length} sân &bull; {dur}h):
              </span>
              <strong className="text-brand-700 text-xs">{formatVND(estimatedCourtFee)}</strong>
            </div>
            {selectedCourts.length > 1 && (
              <div className="flex justify-between text-[10px] text-brand-600">
                <span>Tổng đơn giá các sân:</span>
                <span>{formatVND(totalHourlyRate)}/h</span>
              </div>
            )}
          </div>
        </div>
      </DialogContent>

      <DialogFooter>
        <Button
          onClick={handleSave}
          disabled={selectedCourts.length === 0}
          className="w-full py-2.5 text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-500/25 disabled:opacity-50"
        >
          Lưu Phiên Đánh ({selectedCourts.length} sân)
        </Button>
      </DialogFooter>
    </Dialog>
  );
};
