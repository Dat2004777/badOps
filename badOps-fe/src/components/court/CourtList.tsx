import React, { useState } from "react";
import { Plus, Edit2, Trash2, ShieldAlert, Sparkles } from "lucide-react";
import { useCourts, useDeleteCourt } from "../../hooks/useCourts";
import type { CourtResponseDto } from "../../types/court";
import { formatVND } from "../../lib/utils";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { CourtFormModal } from "./CourtFormModal";
import { ConfirmDeleteModal } from "../ui/ConfirmDeleteModal";

export const CourtList: React.FC = () => {
  const { data: courts = [], isLoading, isError, error, refetch } = useCourts();
  const deleteMutation = useDeleteCourt();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [courtToEdit, setCourtToEdit] = useState<CourtResponseDto | null>(null);
  const [courtToDelete, setCourtToDelete] = useState<CourtResponseDto | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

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
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 backdrop-blur-md p-5 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              Danh sách Sân Cầu Lông
            </h2>
            <span className="text-xs bg-emerald-500/10 text-emerald-400 font-semibold px-2.5 py-0.5 rounded-full border border-emerald-500/20">
              {courts.length} sân
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Quản lý thông tin sân, đơn giá thuê mỗi giờ và trạng thái hoạt động
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            onClick={handleOpenCreate}
            icon={<Plus className="w-4 h-4" />}
          >
            Thêm sân mới
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            placeholder="Tìm theo tên sân..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterStatus("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filterStatus === "ALL"
                ? "bg-slate-700 text-white"
                : "bg-slate-900 text-slate-400 hover:text-slate-200"
            }`}
          >
            Tất cả ({courts.length})
          </button>
          <button
            onClick={() => setFilterStatus("IN_USE")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filterStatus === "IN_USE"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                : "bg-slate-900 text-slate-400 hover:text-slate-200"
            }`}
          >
            Đang dùng ({courts.filter((c) => c.status === "IN_USE").length})
          </button>
          <button
            onClick={() => setFilterStatus("STOPPED")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filterStatus === "STOPPED"
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                : "bg-slate-900 text-slate-400 hover:text-slate-200"
            }`}
          >
            Tạm dừng ({courts.filter((c) => c.status === "STOPPED").length})
          </button>
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 bg-slate-900/40 rounded-2xl border border-slate-800/80 animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="p-8 text-center bg-rose-950/20 border border-rose-900/40 rounded-2xl">
          <ShieldAlert className="w-10 h-10 text-rose-400 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-rose-300">
            Không thể tải dữ liệu sân
          </h3>
          <p className="text-xs text-rose-400/80 mt-1 max-w-sm mx-auto">
            {(error as Error)?.message || "Vui lòng kiểm tra backend server đang chạy tại port 5000"}
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => refetch()}
            className="mt-4"
          >
            Thử lại
          </Button>
        </div>
      ) : filteredCourts.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/30 border border-slate-800 rounded-2xl">
          <div className="w-12 h-12 rounded-full bg-slate-800/80 flex items-center justify-center mx-auto mb-3 text-slate-400">
            🏟️
          </div>
          <h4 className="text-slate-200 font-semibold text-sm">
            Không tìm thấy sân nào
          </h4>
          <p className="text-slate-400 text-xs mt-1">
            {searchTerm
              ? "Hãy thử từ khóa tìm kiếm khác"
              : "Bấm nút 'Thêm sân mới' để bắt đầu tạo sân đầu tiên!"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCourts.map((court) => (
            <div
              key={court.id}
              className="group relative bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-slate-700/80 p-5 rounded-2xl transition-all duration-200 hover:shadow-xl hover:shadow-emerald-950/20 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
                      Mã sân #{court.id}
                    </span>
                    <h3 className="text-lg font-bold text-slate-100 group-hover:text-emerald-300 transition-colors">
                      {court.courtName}
                    </h3>
                  </div>
                  <Badge
                    variant={court.status === "IN_USE" ? "success" : "danger"}
                  >
                    {court.status === "IN_USE" ? "Hoạt động" : "Tạm dừng"}
                  </Badge>
                </div>

                <div className="my-4 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Giá thuê / giờ:</span>
                  <span className="text-base font-bold text-emerald-400">
                    {formatVND(court.pricePerHour)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800/80">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleOpenEdit(court)}
                  icon={<Edit2 className="w-3.5 h-3.5" />}
                >
                  Sửa
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCourtToDelete(court)}
                  disabled={deleteMutation.isPending}
                  className="text-rose-400 hover:text-rose-300 hover:bg-rose-950/30"
                  icon={<Trash2 className="w-3.5 h-3.5" />}
                >
                  Xóa
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal create/edit */}
      <CourtFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        courtToEdit={courtToEdit}
      />

      {/* Modal confirm delete */}
      <ConfirmDeleteModal
        isOpen={!!courtToDelete}
        onClose={() => setCourtToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Xác nhận xóa sân cầu"
        itemName={courtToDelete?.courtName || ""}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
