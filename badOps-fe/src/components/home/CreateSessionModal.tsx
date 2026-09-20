import React, { useState, useEffect } from "react";
import {
  X,
  Trash2,
  Calendar,
  Check,
} from "lucide-react";
import { Court } from "@/types/court";
import { Member } from "@/types/member";
import { Shuttle } from "@/types/shuttle";
import { CreatePlaySessionPayload } from "@/types/playSession";
import { courtService } from "@/services/courtService";
import { memberService } from "@/services/memberService";
import { shuttleService } from "@/services/shuttleService";
import { formatCurrency } from "@/lib/utils";

interface CreateSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreatePlaySessionPayload) => Promise<boolean>;
  isSubmitting?: boolean;
}

export const CreateSessionModal: React.FC<CreateSessionModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
}) => {
  const [courts, setCourts] = useState<Court[]>([]);
  const [availableMembers, setAvailableMembers] = useState<Member[]>([]);
  const [availableShuttles, setAvailableShuttles] = useState<Shuttle[]>([]);

  // Form states
  const [selectedCourtId, setSelectedCourtId] = useState<number | "">("");
  const [startDateStr, setStartDateStr] = useState<string>(() => {
    const d = new Date();
    return d.toISOString().split("T")[0];
  });
  const [startTimeStr, setStartTimeStr] = useState<string>("18:00");
  const [endTimeStr, setEndTimeStr] = useState<string>("20:00");
  const [serviceFee, setServiceFee] = useState<number>(0);
  const [note, setNote] = useState<string>("");

  // Members selection
  const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);
  const [guestNames, setGuestNames] = useState<string[]>([]);
  const [newGuestInput, setNewGuestInput] = useState<string>("");

  // Shuttles used selection
  const [shuttleItems, setShuttleItems] = useState<{ shuttleId: number; quantity: number }[]>([]);

  useEffect(() => {
    if (isOpen) {
      // Load courts, members, shuttles for dropdowns
      Promise.all([
        courtService.getAll(),
        memberService.getAll(),
        shuttleService.getAll(),
      ]).then(([cList, mList, sList]) => {
        const validCourts = cList.filter((c) => c.status === "IN_USE");
        setCourts(validCourts);
        if (validCourts.length > 0 && selectedCourtId === "") {
          setSelectedCourtId(validCourts[0].id);
        }
        setAvailableMembers(mList);
        setAvailableShuttles(sList.filter((s) => s.status === "IN_USE"));
      });
    }
  }, [isOpen, selectedCourtId]);

  const handleToggleMember = (mId: number) => {
    setSelectedMemberIds((prev) =>
      prev.includes(mId) ? prev.filter((id) => id !== mId) : [...prev, mId]
    );
  };

  const handleAddGuest = () => {
    if (newGuestInput.trim()) {
      setGuestNames((prev) => [...prev, newGuestInput.trim()]);
      setNewGuestInput("");
    }
  };

  const handleRemoveGuest = (idx: number) => {
    setGuestNames((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddShuttleRow = () => {
    if (availableShuttles.length === 0) return;
    setShuttleItems((prev) => [
      ...prev,
      { shuttleId: availableShuttles[0].id, quantity: 1 },
    ]);
  };

  const handleUpdateShuttleRow = (
    index: number,
    field: "shuttleId" | "quantity",
    val: number
  ) => {
    setShuttleItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: val } : item))
    );
  };

  const handleRemoveShuttleRow = (index: number) => {
    setShuttleItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourtId) return;

    const startDateTime = new Date(`${startDateStr}T${startTimeStr}:00`);
    const endDateTime = new Date(`${startDateStr}T${endTimeStr}:00`);

    if (endDateTime <= startDateTime) {
      alert("Giờ kết thúc phải diễn ra sau giờ bắt đầu!");
      return;
    }

    // Build member payloads
    const membersPayload = [
      ...selectedMemberIds.map((mId) => ({
        memberId: mId,
        isPaid: false,
      })),
      ...guestNames.map((gName) => ({
        fullName: gName,
        isPaid: false,
      })),
    ];

    const payload: CreatePlaySessionPayload = {
      courtId: Number(selectedCourtId),
      startTime: startDateTime.toISOString(),
      endTime: endDateTime.toISOString(),
      totalServiceFee: Number(serviceFee) || 0,
      note: note.trim() ? note.trim() : null,
      members: membersPayload,
      shuttlesUsed: shuttleItems,
    };

    const success = await onSubmit(payload);
    if (success) {
      onClose();
      // Reset
      setSelectedMemberIds([]);
      setGuestNames([]);
      setShuttleItems([]);
      setNote("");
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-white shadow-xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-700 font-bold">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Tạo Buổi Chơi Mới
              </h2>
              <p className="text-xs text-slate-500">
                Lên lịch đặt sân và thành viên tham gia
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

        {/* Scrollable Form Body */}
        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* 1. Chọn Sân */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Chọn Sân Đấu
            </label>
            {courts.length === 0 ? (
              <p className="text-xs text-amber-600 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                Chưa có sân nào đang hoạt động. Vui lòng thêm sân tại mục &ldquo;Sân Đấu&rdquo; trước!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {courts.map((court) => (
                  <button
                    key={court.id}
                    type="button"
                    onClick={() => setSelectedCourtId(court.id)}
                    className={`flex flex-col text-left p-2.5 rounded-xl border transition-all ${
                      selectedCourtId === court.id
                        ? "border-sky-500 bg-sky-50/50 ring-2 ring-sky-500/20"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-semibold text-xs text-slate-900 truncate">
                        {court.courtName}
                      </span>
                      {selectedCourtId === court.id && (
                        <Check className="h-4 w-4 text-sky-600" />
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500 mt-0.5">
                      {formatCurrency(court.pricePerHour)}/giờ
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. Ngày và Khung Giờ */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Ngày chơi
              </label>
              <input
                type="date"
                value={startDateStr}
                onChange={(e) => setStartDateStr(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Bắt đầu
              </label>
              <input
                type="time"
                value={startTimeStr}
                onChange={(e) => setStartTimeStr(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Kết thúc
              </label>
              <input
                type="time"
                value={endTimeStr}
                onChange={(e) => setEndTimeStr(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {/* 3. Thành Viên Tham Gia */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Thành Viên Tham Gia ({selectedMemberIds.length + guestNames.length})
              </label>
            </div>

            {availableMembers.length > 0 && (
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
                {availableMembers.map((m) => {
                  const isSelected = selectedMemberIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleToggleMember(m.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium border transition-all ${
                        isSelected
                          ? "bg-sky-600 text-white border-sky-600 shadow-xs"
                          : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <span>{m.fullName}</span>
                      {isSelected && <Check className="h-3 w-3" />}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Thêm khách ngoài */}
            <div className="flex items-center gap-1.5 mt-2">
              <input
                type="text"
                placeholder="Nhập tên khách mời vãng lai..."
                value={newGuestInput}
                onChange={(e) => setNewGuestInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddGuest())}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddGuest}
                className="rounded-xl bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-300 transition-colors"
              >
                + Khách
              </button>
            </div>

            {guestNames.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {guestNames.map((g, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-100 text-amber-800 px-2 py-0.5 text-xs font-medium"
                  >
                    <span>{g} (Khách)</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveGuest(idx)}
                      className="hover:text-amber-950"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 4. Cầu Sử Dụng */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Cầu Sử Dụng Từ Kho
              </label>
              {availableShuttles.length > 0 && (
                <button
                  type="button"
                  onClick={handleAddShuttleRow}
                  className="text-xs font-semibold text-sky-600 hover:text-sky-700"
                >
                  + Thêm loại cầu
                </button>
              )}
            </div>

            {shuttleItems.length === 0 ? (
              <p className="text-xs text-slate-400 italic bg-slate-50 p-2 rounded-xl border border-slate-100">
                Chưa thêm cầu (có thể cập nhật sau khi đánh xong)
              </p>
            ) : (
              <div className="space-y-2">
                {shuttleItems.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <select
                      value={item.shuttleId}
                      onChange={(e) =>
                        handleUpdateShuttleRow(idx, "shuttleId", Number(e.target.value))
                      }
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none"
                    >
                      {availableShuttles.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.shuttleName} (còn {s.remainingQuantity} quả)
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) =>
                        handleUpdateShuttleRow(idx, "quantity", Number(e.target.value))
                      }
                      className="w-16 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs text-center font-bold text-slate-900 focus:bg-white focus:outline-none"
                    />
                    <span className="text-xs text-slate-500">quả</span>

                    <button
                      type="button"
                      onClick={() => handleRemoveShuttleRow(idx)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 5. Phụ Phí Dịch Vụ & Ghi Chú */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Tiền dịch vụ khác (VND)
              </label>
              <input
                type="number"
                min={0}
                step={5000}
                value={serviceFee === 0 ? "" : serviceFee}
                placeholder="0"
                onChange={(e) => setServiceFee(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Ghi chú trận đấu
              </label>
              <input
                type="text"
                placeholder="vd: Giao lưu đôi nam..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !selectedCourtId}
              className="flex-1 rounded-xl bg-sky-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-sky-700 disabled:opacity-50 transition-all"
            >
              {isSubmitting ? "Đang lưu..." : "Xác nhận tạo buổi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateSessionModal;
