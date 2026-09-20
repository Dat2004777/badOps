import React, { useState } from "react";
import {
  LayoutDashboard,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Power,
  Clock,
} from "lucide-react";
import { useCourts } from "@/hooks/useCourts";
import { Court, CourtStatus } from "@/types/court";
import { formatCurrency } from "@/lib/utils";

export const CourtsPage: React.FC = () => {
  const {
    courts,
    totalCount,
    activeCount,
    isLoading,
    isMutating,
    notice,
    clearNotice,
    createCourt,
    updateCourt,
    toggleStatus,
    deleteCourt,
  } = useCourts();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourt, setEditingCourt] = useState<Court | null>(null);
  const [courtNameInput, setCourtNameInput] = useState("");
  const [priceInput, setPriceInput] = useState<number>(100000);
  const [statusInput, setStatusInput] = useState<CourtStatus>("IN_USE");
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const handleOpenCreate = () => {
    setEditingCourt(null);
    setCourtNameInput("");
    setPriceInput(100000);
    setStatusInput("IN_USE");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: Court) => {
    setEditingCourt(c);
    setCourtNameInput(c.courtName);
    setPriceInput(c.pricePerHour);
    setStatusInput(c.status);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courtNameInput.trim()) return;

    if (editingCourt) {
      const ok = await updateCourt(editingCourt.id, {
        courtName: courtNameInput.trim(),
        pricePerHour: Number(priceInput) || 0,
        status: statusInput,
      });
      if (ok) setIsModalOpen(false);
    } else {
      const ok = await createCourt({
        courtName: courtNameInput.trim(),
        pricePerHour: Number(priceInput) || 0,
      });
      if (ok) setIsModalOpen(false);
    }
  };

  const handleConfirmDelete = async (id: number) => {
    await deleteCourt(id);
    setDeleteConfirmId(null);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner & Action */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Quản Lý Sân Cầu Lông
          </h2>
          <p className="text-xs text-slate-500">
            {activeCount}/{totalCount} sân đang sẵn sàng hoạt động
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-sky-700 active:scale-95 transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm sân mới</span>
        </button>
      </div>

      {/* Notice Banner */}
      {notice && (
        <div
          className={`flex items-center justify-between rounded-xl p-3 text-xs font-semibold ${
            notice.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-700 border border-rose-200"
          }`}
        >
          <div className="flex items-center gap-1.5">
            {notice.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-rose-600" />
            )}
            <span>{notice.text}</span>
          </div>
          <button onClick={clearNotice} className="text-slate-400 hover:text-slate-600">
            &times;
          </button>
        </div>
      )}

      {/* Court Cards List */}
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-200/70" />
          ))}
        </div>
      ) : courts.length > 0 ? (
        <div className="space-y-3">
          {courts.map((court) => (
            <div
              key={court.id}
              className="rounded-2xl bg-white p-4 border border-slate-200/90 shadow-2xs hover:shadow-xs transition-all flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl font-bold text-xs shrink-0 ${
                      court.status === "IN_USE"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <LayoutDashboard className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {court.courtName}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                      <Clock className="h-3 w-3 text-slate-400" />
                      <span className="font-semibold text-slate-700">
                        {formatCurrency(court.pricePerHour)}
                      </span>
                      <span>/ giờ</span>
                    </div>
                  </div>
                </div>

                {/* Status Badge */}
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                    court.status === "IN_USE"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-300"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      court.status === "IN_USE" ? "bg-emerald-500" : "bg-slate-400"
                    }`}
                  />
                  {court.status === "IN_USE" ? "Hoạt động" : "Tạm ngưng"}
                </span>
              </div>

              {/* Actions row */}
              <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => toggleStatus(court)}
                  disabled={isMutating}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    court.status === "IN_USE"
                      ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  <span>
                    {court.status === "IN_USE" ? "Tạm dừng sân" : "Mở sân lại"}
                  </span>
                </button>

                <div className="flex items-center gap-1">
                  {deleteConfirmId === court.id ? (
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] text-rose-600 font-medium">
                        Xóa?
                      </span>
                      <button
                        type="button"
                        onClick={() => handleConfirmDelete(court.id)}
                        disabled={isMutating}
                        className="rounded-lg bg-rose-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-rose-700"
                      >
                        Đồng ý
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(null)}
                        className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600 hover:bg-slate-200"
                      >
                        Bỏ
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(court)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                        title="Sửa thông tin sân"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(court.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        title="Xóa sân"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 mb-3">
            <LayoutDashboard className="h-6 w-6" />
          </div>
          <h4 className="text-sm font-bold text-slate-800">Chưa có sân nào</h4>
          <p className="mt-1 text-xs text-slate-500 max-w-xs">
            Hãy thêm sân đầu tiên để bắt đầu tạo lịch và theo dõi buổi chơi!
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="mt-4 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-sky-700"
          >
            + Thêm sân ngay
          </button>
        </div>
      )}

      {/* Modal Thêm / Sửa Sân */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
        >
          <div className="absolute inset-0" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                {editingCourt ? "Sửa Thông Tin Sân" : "Thêm Sân Mới"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tên sân đấu <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="vd: Sân 1 - Thảm Yonex..."
                  value={courtNameInput}
                  onChange={(e) => setCourtNameInput(e.target.value)}
                  autoFocus
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Đơn giá mỗi giờ (VND) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={priceInput}
                  onChange={(e) => setPriceInput(Number(e.target.value) || 0)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none"
                />
              </div>

              {editingCourt && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Trạng thái sân
                  </label>
                  <select
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value as CourtStatus)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none"
                  >
                    <option value="IN_USE">Hoạt động (IN_USE)</option>
                    <option value="STOPPED">Tạm dừng (STOPPED)</option>
                  </select>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isMutating || !courtNameInput.trim()}
                  className="flex-1 rounded-xl bg-sky-600 py-2 text-xs font-bold text-white hover:bg-sky-700 disabled:opacity-50"
                >
                  {isMutating ? "Đang lưu..." : "Xác nhận"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourtsPage;
