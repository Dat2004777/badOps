import React, { useState } from "react";
import {
  Archive,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Receipt,
  CircleDot,
  Calendar,
} from "lucide-react";
import { useShuttles } from "@/hooks/useShuttles";
import { Shuttle, ShuttleStatus } from "@/types/shuttle";
import { formatCurrency } from "@/lib/utils";

export const ShuttlesPage: React.FC = () => {
  const {
    shuttles,
    receipts,
    totalStockPieces,
    isLoading,
    isMutating,
    notice,
    clearNotice,
    createShuttle,
    updateShuttle,
    deleteShuttle,
    createReceipt,
  } = useShuttles();

  const [activeSubTab, setActiveSubTab] = useState<"shuttles" | "receipts">("shuttles");

  // Modal Shuttles
  const [isShuttleModalOpen, setIsShuttleModalOpen] = useState(false);
  const [editingShuttle, setEditingShuttle] = useState<Shuttle | null>(null);
  const [shuttleNameInput, setShuttleNameInput] = useState("");
  const [sellPriceInput, setSellPriceInput] = useState<number>(25000);
  const [shuttleStatusInput, setShuttleStatusInput] = useState<ShuttleStatus>("IN_USE");
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // Modal Receipts
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [selectedShuttleId, setSelectedShuttleId] = useState<number | "">("");
  const [tubeQuantityInput, setTubeQuantityInput] = useState<number>(5);
  const [totalAmountInput, setTotalAmountInput] = useState<number>(1250000);
  const [importDateInput, setImportDateInput] = useState<string>(() => {
    return new Date().toISOString().split("T")[0];
  });

  // Open Shuttle Create/Edit
  const handleOpenCreateShuttle = () => {
    setEditingShuttle(null);
    setShuttleNameInput("");
    setSellPriceInput(25000);
    setShuttleStatusInput("IN_USE");
    setIsShuttleModalOpen(true);
  };

  const handleOpenEditShuttle = (s: Shuttle) => {
    setEditingShuttle(s);
    setShuttleNameInput(s.shuttleName);
    setSellPriceInput(s.pieceSellPrice || 0);
    setShuttleStatusInput(s.status);
    setIsShuttleModalOpen(true);
  };

  const handleSaveShuttle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shuttleNameInput.trim()) return;

    if (editingShuttle) {
      const ok = await updateShuttle(editingShuttle.id, {
        shuttleName: shuttleNameInput.trim(),
        pieceSellPrice: Number(sellPriceInput) || 0,
        status: shuttleStatusInput,
      });
      if (ok) setIsShuttleModalOpen(false);
    } else {
      const ok = await createShuttle({
        shuttleName: shuttleNameInput.trim(),
      });
      if (ok) setIsShuttleModalOpen(false);
    }
  };

  // Open Receipt Create
  const handleOpenCreateReceipt = () => {
    if (shuttles.length > 0 && selectedShuttleId === "") {
      setSelectedShuttleId(shuttles[0].id);
    }
    setIsReceiptModalOpen(true);
  };

  const handleSaveReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShuttleId) return;

    const ok = await createReceipt({
      shuttleId: Number(selectedShuttleId),
      tubeQuantity: Number(tubeQuantityInput) || 1,
      totalAmount: Number(totalAmountInput) || 0,
      importDate: new Date(importDateInput).toISOString(),
    });
    if (ok) setIsReceiptModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner & Action */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Quản Lý Kho Cầu
          </h2>
          <p className="text-xs text-slate-500">
            Tổng tồn kho hiện tại: <span className="font-bold text-sky-700">{totalStockPieces} quả</span> ({Math.floor(totalStockPieces / 12)} ống)
          </p>
        </div>

        {activeSubTab === "shuttles" ? (
          <button
            type="button"
            onClick={handleOpenCreateShuttle}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-sky-700 active:scale-95 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm loại cầu</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleOpenCreateReceipt}
            disabled={shuttles.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-purple-700 active:scale-95 disabled:opacity-50 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Tạo phiếu nhập</span>
          </button>
        )}
      </div>

      {/* Sub Tabs Pill Switcher */}
      <div className="flex rounded-xl bg-slate-200/80 p-1">
        <button
          type="button"
          onClick={() => setActiveSubTab("shuttles")}
          className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition-all ${
            activeSubTab === "shuttles"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Danh Sách Cầu ({shuttles.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab("receipts")}
          className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition-all ${
            activeSubTab === "receipts"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Lịch Sử Nhập Kho ({receipts.length})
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

      {/* Content for TAB 1: Shuttles List */}
      {activeSubTab === "shuttles" && (
        <>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-200/70" />
              ))}
            </div>
          ) : shuttles.length > 0 ? (
            <div className="space-y-3">
              {shuttles.map((shuttle) => (
                <div
                  key={shuttle.id}
                  className="rounded-2xl bg-white p-4 border border-slate-200/90 shadow-2xs hover:shadow-xs transition-all flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700 font-bold shrink-0">
                        <CircleDot className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {shuttle.shuttleName}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5">
                          <span>
                            Tồn kho:{" "}
                            <strong className="text-sky-700 font-bold">
                              {shuttle.remainingQuantity} quả
                            </strong>
                          </span>
                          <span>&bull;</span>
                          <span>
                            Giá bán:{" "}
                            <strong className="text-slate-900 font-semibold">
                              {shuttle.pieceSellPrice
                                ? formatCurrency(shuttle.pieceSellPrice)
                                : "Chưa đặt giá"}
                            </strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                        shuttle.status === "IN_USE"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-100 text-slate-600 border-slate-300"
                      }`}
                    >
                      {shuttle.status === "IN_USE" ? "Đang bán" : "Ngưng bán"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] bg-slate-100 px-2 py-0.5 rounded-md font-medium text-slate-600">
                        1 ống = {shuttle.piecesPerTube} quả
                      </span>
                      {shuttle.pieceCostPrice ? (
                        <span className="text-[11px] text-slate-400">
                          Giá vốn gần nhất: {formatCurrency(shuttle.pieceCostPrice)}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-1">
                      {deleteConfirmId === shuttle.id ? (
                        <div className="flex items-center gap-1">
                          <span className="text-[11px] text-rose-600 font-medium">
                            Xóa?
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteShuttle(shuttle.id);
                              setDeleteConfirmId(null);
                            }}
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
                            onClick={() => handleOpenEditShuttle(shuttle)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                            title="Sửa giá & thông tin"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(shuttle.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                            title="Xóa loại cầu"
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
                <Archive className="h-6 w-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">
                Kho cầu chưa có sản phẩm nào
              </h4>
              <p className="mt-1 text-xs text-slate-500 max-w-xs">
                Hãy thêm tên loại cầu (vd: Victor Champion, Yonex AS-30) để bắt đầu nhập kho!
              </p>
              <button
                type="button"
                onClick={handleOpenCreateShuttle}
                className="mt-4 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-sky-700"
              >
                + Thêm loại cầu ngay
              </button>
            </div>
          )}
        </>
      )}

      {/* Content for TAB 2: Receipts List */}
      {activeSubTab === "receipts" && (
        <>
          {receipts.length > 0 ? (
            <div className="space-y-2.5">
              {receipts.map((rc) => (
                <div
                  key={rc.id}
                  className="rounded-2xl bg-white p-3.5 border border-slate-200/90 shadow-2xs flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-100 text-purple-700 shrink-0">
                        <Receipt className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">
                          {rc.shuttle?.shuttleName || "Cầu nhập kho"}
                        </h4>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                          <Calendar className="h-3 w-3 text-slate-400" />
                          <span>
                            {rc.importDate
                              ? new Date(rc.importDate).toLocaleDateString("vi-VN")
                              : ""}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-900 block">
                        {formatCurrency(rc.totalAmount)}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        Tổng tiền nhập
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-slate-50 p-2 text-[11px] font-medium text-slate-600 border border-slate-100">
                    <span>Số lượng: <strong>{rc.tubeQuantity} ống</strong> ({rc.tubeQuantity * 12} quả)</span>
                    <span>Giá vốn: <strong className="text-purple-700">{formatCurrency(rc.pieceCost)}/quả</strong></span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 mb-3">
                <Receipt className="h-6 w-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">
                Chưa có phiếu nhập kho nào
              </h4>
              <p className="mt-1 text-xs text-slate-500 max-w-xs">
                Hãy tạo phiếu nhập kho để cập nhật số lượng quả vào kho và chốt giá vốn tự động!
              </p>
              {shuttles.length > 0 && (
                <button
                  type="button"
                  onClick={handleOpenCreateReceipt}
                  className="mt-4 rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-purple-700"
                >
                  + Tạo phiếu nhập kho
                </button>
              )}
            </div>
          )}
        </>
      )}

      {/* Modal Thêm / Sửa Loại Cầu */}
      {isShuttleModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
        >
          <div className="absolute inset-0" onClick={() => setIsShuttleModalOpen(false)} />
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                {editingShuttle ? "Sửa Thông Tin Cầu" : "Thêm Loại Cầu Mới"}
              </h3>
              <button
                type="button"
                onClick={() => setIsShuttleModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveShuttle} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tên loại cầu <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="vd: Victor Champion No.1, Yonex AS-30..."
                  value={shuttleNameInput}
                  onChange={(e) => setShuttleNameInput(e.target.value)}
                  autoFocus
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none"
                />
              </div>

              {editingShuttle && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Giá bán lẻ 1 quả (VND)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={sellPriceInput}
                      onChange={(e) => setSellPriceInput(Number(e.target.value) || 0)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Trạng thái kinh doanh
                    </label>
                    <select
                      value={shuttleStatusInput}
                      onChange={(e) => setShuttleStatusInput(e.target.value as ShuttleStatus)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none"
                    >
                      <option value="IN_USE">Đang mở bán (IN_USE)</option>
                      <option value="STOPPED">Tạm dừng bán (STOPPED)</option>
                    </select>
                  </div>
                </>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsShuttleModalOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isMutating || !shuttleNameInput.trim()}
                  className="flex-1 rounded-xl bg-sky-600 py-2 text-xs font-bold text-white hover:bg-sky-700 disabled:opacity-50"
                >
                  {isMutating ? "Đang lưu..." : "Xác nhận"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tạo Phiếu Nhập Kho */}
      {isReceiptModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
        >
          <div className="absolute inset-0" onClick={() => setIsReceiptModalOpen(false)} />
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                Tạo Phiếu Nhập Kho Cầu
              </h3>
              <button
                type="button"
                onClick={() => setIsReceiptModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveReceipt} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Chọn loại cầu nhập <span className="text-rose-500">*</span>
                </label>
                <select
                  value={selectedShuttleId}
                  onChange={(e) => setSelectedShuttleId(Number(e.target.value))}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none"
                >
                  {shuttles.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.shuttleName} (hiện còn {s.remainingQuantity} quả)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Số ống nhập <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={tubeQuantityInput}
                    onChange={(e) => setTubeQuantityInput(Number(e.target.value) || 1)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    = {tubeQuantityInput * 12} quả
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tổng tiền nhập (VND) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    value={totalAmountInput}
                    onChange={(e) => setTotalAmountInput(Number(e.target.value) || 0)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ngày nhập kho
                </label>
                <input
                  type="date"
                  value={importDateInput}
                  onChange={(e) => setImportDateInput(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none"
                />
              </div>

              {tubeQuantityInput > 0 && totalAmountInput > 0 && (
                <div className="rounded-xl bg-purple-50 p-2.5 text-xs text-purple-900 border border-purple-200">
                  <span className="font-semibold">Giá vốn tự động tính: </span>
                  <span className="font-bold text-purple-700">
                    {formatCurrency(Math.round(totalAmountInput / (tubeQuantityInput * 12)))}
                  </span>
                  <span> / quả</span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsReceiptModalOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isMutating || !selectedShuttleId}
                  className="flex-1 rounded-xl bg-purple-600 py-2 text-xs font-bold text-white hover:bg-purple-700 disabled:opacity-50"
                >
                  {isMutating ? "Đang lưu..." : "Xác nhận nhập"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShuttlesPage;
