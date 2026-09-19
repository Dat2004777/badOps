import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  X,
  Package,
  ShieldAlert,
  AlertTriangle,
  Coins,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useShuttles, useDeleteShuttle } from "../hooks/useShuttles";
import type { ShuttleResponseDto } from "../types/shuttle";
import { formatVND } from "../lib/utils";
import { ShuttleFormModal } from "../components/shuttle/ShuttleFormModal";
import { ConfirmDeleteModal } from "../components/ui/ConfirmDeleteModal";

export const ShuttlesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: shuttles = [], isLoading, isError, error, refetch } = useShuttles();
  const deleteMutation = useDeleteShuttle();

  const isActionNew = searchParams.get("action") === "new";
  const [isModalOpen, setIsModalOpen] = useState(isActionNew);
  const [shuttleToEdit, setShuttleToEdit] = useState<ShuttleResponseDto | null>(null);
  const [shuttleToDelete, setShuttleToDelete] = useState<ShuttleResponseDto | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (searchParams.get("action")) {
      setSearchParams({}, { replace: true });
    }
  };

  const filteredShuttles = shuttles.filter((shuttle) =>
    shuttle.shuttleName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalStock = shuttles.reduce((sum, s) => sum + (s.remainingQuantity || 0), 0);
  const lowStockCount = shuttles.filter((s) => (s.remainingQuantity || 0) <= 12).length;

  const handleOpenCreate = () => {
    setShuttleToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (shuttle: ShuttleResponseDto) => {
    setShuttleToEdit(shuttle);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (shuttleToDelete) {
      await deleteMutation.mutateAsync(shuttleToDelete.id);
      setShuttleToDelete(null);
    }
  };

  return (
    <div className="space-y-3 pb-6 text-neutral-100">
      {/* iOS Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Tìm loại cầu..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-9 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-teal-500 transition-all"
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

      {/* Stock Summary Mini Banner */}
      <div className="grid grid-cols-2 gap-2">
        <div className="p-2.5 bg-neutral-900/80 border border-neutral-800/80 rounded-xl flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <Package className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">{totalStock} quả</div>
            <div className="text-[10px] text-neutral-400">Tổng tồn trong kho</div>
          </div>
        </div>

        <div className="p-2.5 bg-neutral-900/80 border border-neutral-800/80 rounded-xl flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <AlertTriangle className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">{lowStockCount} loại</div>
            <div className="text-[10px] text-neutral-400">Tồn ít (&le; 1 ống)</div>
          </div>
        </div>
      </div>

      {/* Header with Quick Add Button */}
      <div className="flex items-center justify-between px-1 pt-1">
        <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
          Loại cầu ({filteredShuttles.length})
        </span>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-1 text-xs font-semibold text-teal-400 hover:text-teal-300 py-0.5 px-2 bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/20 rounded-full transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm cầu</span>
        </button>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Error state */}
      {isError && (
        <div className="p-4 text-center bg-rose-950/20 border border-rose-900/40 rounded-2xl space-y-2">
          <ShieldAlert className="w-8 h-8 text-rose-400 mx-auto" />
          <h3 className="text-xs font-semibold text-rose-300">Không thể tải dữ liệu cầu</h3>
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
      {!isLoading && !isError && filteredShuttles.length === 0 && (
        <div className="p-8 text-center bg-neutral-900/40 border border-neutral-800/80 rounded-2xl space-y-2">
          <div className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center mx-auto text-neutral-400 text-lg">
            📦
          </div>
          <p className="text-xs font-semibold text-neutral-200">Không tìm thấy loại cầu nào</p>
          <p className="text-[11px] text-neutral-500">
            {searchTerm ? "Thử tìm kiếm với từ khoá khác" : "Chưa có loại cầu nào trong kho"}
          </p>
          {!searchTerm && (
            <button
              onClick={handleOpenCreate}
              className="mt-2 px-3 py-1.5 bg-teal-500 text-black text-xs font-semibold rounded-xl hover:bg-teal-400 transition-colors"
            >
              Thêm loại cầu đầu tiên
            </button>
          )}
        </div>
      )}

      {/* iOS Shuttle Cards List */}
      {!isLoading && !isError && filteredShuttles.length > 0 && (
        <div className="space-y-2.5">
          {filteredShuttles.map((shuttle) => {
            const qty = shuttle.remainingQuantity || 0;
            const isLow = qty <= 12;
            const isCritical = qty <= 4;
            const isOnline = shuttle.status === "IN_USE";

            const profit =
              shuttle.pieceSellPrice && shuttle.pieceCostPrice
                ? shuttle.pieceSellPrice - shuttle.pieceCostPrice
                : null;

            return (
              <div
                key={shuttle.id}
                className="p-3.5 bg-neutral-900/90 border border-neutral-800/80 rounded-2xl space-y-2.5 shadow-sm hover:border-neutral-700 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-teal-500/15 border border-teal-500/30 text-teal-400 flex items-center justify-center font-bold text-sm">
                      🏸
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-neutral-100 leading-tight">
                        {shuttle.shuttleName}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span
                          className={`inline-flex items-center gap-0.5 text-[10px] font-semibold px-2 py-0.2 rounded-full border ${
                            isOnline
                              ? "bg-teal-500/15 text-teal-400 border-teal-500/30"
                              : "bg-neutral-800 text-neutral-400 border-neutral-700"
                          }`}
                        >
                          {isOnline ? (
                            <>
                              <CheckCircle2 className="w-2.5 h-2.5" /> Sử dụng
                            </>
                          ) : (
                            <>
                              <XCircle className="w-2.5 h-2.5" /> Dừng
                            </>
                          )}
                        </span>
                        <span className="text-[10px] text-neutral-400">
                          {shuttle.piecesPerTube} quả/ống
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(shuttle)}
                      className="p-1.5 bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-lg transition-colors"
                      title="Sửa loại cầu"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setShuttleToDelete(shuttle)}
                      className="p-1.5 bg-neutral-800/80 hover:bg-rose-950/60 text-neutral-400 hover:text-rose-400 rounded-lg transition-colors"
                      title="Xoá loại cầu"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Stock bar & pricing grid */}
                <div className="pt-2 border-t border-neutral-800/60 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-400 text-[11px]">Tồn kho:</span>
                    <span
                      className={`font-bold px-2 py-0.5 rounded-full text-xs ${
                        isCritical
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse"
                          : isLow
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      }`}
                    >
                      {qty} quả ({Math.floor(qty / shuttle.piecesPerTube)} ống +{" "}
                      {qty % shuttle.piecesPerTube} quả)
                    </span>
                  </div>

                  {/* Price Info Grid */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="p-2 bg-neutral-950/80 rounded-xl border border-neutral-800/60">
                      <span className="text-[10px] text-neutral-400 block">Giá vốn 1 quả</span>
                      <span className="text-xs font-semibold text-neutral-200">
                        {shuttle.pieceCostPrice ? formatVND(shuttle.pieceCostPrice) : "Chưa có"}
                      </span>
                    </div>

                    <div className="p-2 bg-neutral-950/80 rounded-xl border border-neutral-800/60">
                      <span className="text-[10px] text-neutral-400 block">Giá bán 1 quả</span>
                      <span className="text-xs font-bold text-teal-400">
                        {shuttle.pieceSellPrice ? formatVND(shuttle.pieceSellPrice) : "Chưa có"}
                      </span>
                    </div>
                  </div>

                  {profit !== null && (
                    <div className="flex items-center justify-between text-[11px] px-1 text-neutral-400">
                      <span className="flex items-center gap-1">
                        <Coins className="w-3 h-3 text-neutral-500" />
                        Chênh lệch lãi:
                      </span>
                      <span className={profit >= 0 ? "text-emerald-400 font-medium" : "text-rose-400 font-medium"}>
                        {profit >= 0 ? `+${formatVND(profit)}` : formatVND(profit)} / quả
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <ShuttleFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        shuttleToEdit={shuttleToEdit}
      />

      <ConfirmDeleteModal
        isOpen={!!shuttleToDelete}
        onClose={() => setShuttleToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Xoá loại cầu lông"
        itemName={shuttleToDelete?.shuttleName || ""}
        description="Thao tác này sẽ xoá loại cầu khỏi hệ thống. Bạn có chắc chắn muốn tiếp tục?"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
