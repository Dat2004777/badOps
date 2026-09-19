import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  X,
  Clock,
  ShieldAlert,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useCourts, useDeleteCourt } from "../hooks/useCourts";
import type { CourtResponseDto } from "../types/court";
import { formatVND } from "../lib/utils";
import { CourtFormModal } from "../components/court/CourtFormModal";
import { ConfirmDeleteModal } from "../components/ui/ConfirmDeleteModal";

export const CourtsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: courts = [], isLoading, isError, error, refetch } = useCourts();
  const deleteMutation = useDeleteCourt();

  const isActionNew = searchParams.get("action") === "new";
  const [isModalOpen, setIsModalOpen] = useState(isActionNew);
  const [courtToEdit, setCourtToEdit] = useState<CourtResponseDto | null>(null);
  const [courtToDelete, setCourtToDelete] = useState<CourtResponseDto | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"ALL" | "IN_USE" | "STOPPED">("ALL");

  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (searchParams.get("action")) {
      setSearchParams({}, { replace: true });
    }
  };

  const filteredCourts = courts.filter((court) => {
    const matchesSearch = court.courtName
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === "ALL" || court.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleOpenCreate = () => {
    setCourtToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (court: CourtResponseDto) => {
    setCourtToEdit(court);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (courtToDelete) {
      await deleteMutation.mutateAsync(courtToDelete.id);
      setCourtToDelete(null);
    }
  };

  return (
    <div className="space-y-3 pb-6 text-neutral-100">
      {/* iOS Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Tìm tên sân..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-9 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-all"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* iOS Segmented Control */}
      <div className="grid grid-cols-3 p-1 bg-neutral-900/90 border border-neutral-800/80 rounded-xl text-xs">
        <button
          onClick={() => setFilterStatus("ALL")}
          className={`py-1.5 rounded-lg font-medium transition-all ${
            filterStatus === "ALL"
              ? "bg-neutral-800 text-emerald-400 shadow-sm"
              : "text-neutral-400 hover:text-neutral-200"
          }`}
        >
          Tất cả ({courts.length})
        </button>
        <button
          onClick={() => setFilterStatus("IN_USE")}
          className={`py-1.5 rounded-lg font-medium transition-all ${
            filterStatus === "IN_USE"
              ? "bg-neutral-800 text-emerald-400 shadow-sm"
              : "text-neutral-400 hover:text-neutral-200"
          }`}
        >
          Đang dùng ({courts.filter((c) => c.status === "IN_USE").length})
        </button>
        <button
          onClick={() => setFilterStatus("STOPPED")}
          className={`py-1.5 rounded-lg font-medium transition-all ${
            filterStatus === "STOPPED"
              ? "bg-neutral-800 text-rose-400 shadow-sm"
              : "text-neutral-400 hover:text-neutral-200"
          }`}
        >
          Tạm dừng ({courts.filter((c) => c.status === "STOPPED").length})
        </button>
      </div>

      {/* Header with Quick Add Button */}
      <div className="flex items-center justify-between px-1 pt-1">
        <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
          Danh sách ({filteredCourts.length})
        </span>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 py-0.5 px-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 rounded-full transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm sân</span>
        </button>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Error state */}
      {isError && (
        <div className="p-4 text-center bg-rose-950/20 border border-rose-900/40 rounded-2xl space-y-2">
          <ShieldAlert className="w-8 h-8 text-rose-400 mx-auto" />
          <h3 className="text-xs font-semibold text-rose-300">Không thể tải dữ liệu sân</h3>
          <p className="text-[11px] text-rose-400/80">
            {(error as Error)?.message || "Vui lòng kiểm tra backend server"}
          </p>
          <button
            onClick={() => refetch()}
            className="px-3 py-1 bg-neutral-800 hover:bg-neutral-700 text-xs rounded-lg text-neutral-200 mt-2"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && filteredCourts.length === 0 && (
        <div className="p-8 text-center bg-neutral-900/40 border border-neutral-800/80 rounded-2xl space-y-2">
          <div className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center mx-auto text-neutral-400 text-lg">
            🏟️
          </div>
          <p className="text-xs font-semibold text-neutral-200">Không tìm thấy sân nào</p>
          <p className="text-[11px] text-neutral-500">
            {searchTerm ? "Thử tìm kiếm với từ khoá khác" : "Chưa có sân nào được thêm vào hệ thống"}
          </p>
          {!searchTerm && (
            <button
              onClick={handleOpenCreate}
              className="mt-2 px-3 py-1.5 bg-emerald-500 text-black text-xs font-semibold rounded-xl hover:bg-emerald-400 transition-colors"
            >
              Thêm sân đầu tiên
            </button>
          )}
        </div>
      )}

      {/* iOS Court Cards List */}
      {!isLoading && !isError && filteredCourts.length > 0 && (
        <div className="space-y-2.5">
          {filteredCourts.map((court) => {
            const isOnline = court.status === "IN_USE";
            return (
              <div
                key={court.id}
                className="p-3.5 bg-neutral-900/90 border border-neutral-800/80 rounded-2xl space-y-2.5 shadow-sm hover:border-neutral-700 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                        isOnline
                          ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-400"
                          : "bg-neutral-800 border border-neutral-700 text-neutral-400"
                      }`}
                    >
                      {court.id}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-neutral-100 leading-tight">
                        {court.courtName}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.2 rounded-full border ${
                            isOnline
                              ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                              : "bg-neutral-800 text-neutral-400 border-neutral-700"
                          }`}
                        >
                          {isOnline ? (
                            <>
                              <CheckCircle2 className="w-2.5 h-2.5" /> Đang dùng
                            </>
                          ) : (
                            <>
                              <XCircle className="w-2.5 h-2.5" /> Tạm dừng
                            </>
                          )}
                        </span>
                        <span className="text-[10px] text-neutral-500 font-mono">
                          ID: #{court.id}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(court)}
                      className="p-1.5 bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-lg transition-colors"
                      title="Sửa sân"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setCourtToDelete(court)}
                      className="p-1.5 bg-neutral-800/80 hover:bg-rose-950/60 text-neutral-400 hover:text-rose-400 rounded-lg transition-colors"
                      title="Xoá sân"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Price & info row */}
                <div className="pt-2 border-t border-neutral-800/60 flex items-center justify-between text-xs">
                  <span className="text-neutral-400 text-[11px] flex items-center gap-1">
                    <Clock className="w-3 h-3 text-neutral-500" />
                    Đơn giá thuê:
                  </span>
                  <span className="font-bold text-emerald-400 text-sm">
                    {formatVND(court.pricePerHour)}
                    <span className="text-[10px] font-normal text-neutral-400 ml-1">/giờ</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <CourtFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        courtToEdit={courtToEdit}
      />

      <ConfirmDeleteModal
        isOpen={!!courtToDelete}
        onClose={() => setCourtToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Xoá sân cầu lông"
        itemName={courtToDelete?.courtName || ""}
        description="Thao tác này sẽ xoá sân khỏi hệ thống. Bạn có chắc chắn muốn tiếp tục?"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
