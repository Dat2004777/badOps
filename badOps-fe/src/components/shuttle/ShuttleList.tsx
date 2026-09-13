import React, { useState } from "react";
import { Plus, Edit2, Trash2, ShieldAlert, Package, TrendingUp } from "lucide-react";
import { useShuttles, useDeleteShuttle } from "../../hooks/useShuttles";
import type { ShuttleResponseDto } from "../../types/shuttle";
import { formatVND } from "../../lib/utils";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { ShuttleFormModal } from "./ShuttleFormModal";
import { ConfirmDeleteModal } from "../ui/ConfirmDeleteModal";

export const ShuttleList: React.FC = () => {
  const { data: shuttles = [], isLoading, isError, error, refetch } = useShuttles();
  const deleteMutation = useDeleteShuttle();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [shuttleToEdit, setShuttleToEdit] = useState<ShuttleResponseDto | null>(null);
  const [shuttleToDelete, setShuttleToDelete] = useState<ShuttleResponseDto | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredShuttles = shuttles.filter((s) =>
    s.shuttleName.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 backdrop-blur-md p-5 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Package className="w-5 h-5 text-sky-400" />
              Kho & Quản Lý Cầu Lông
            </h2>
            <span className="text-xs bg-sky-500/10 text-sky-400 font-semibold px-2.5 py-0.5 rounded-full border border-sky-500/20">
              {shuttles.length} loại
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Quản lý tồn kho quả cầu, giá nhập ống, giá vốn và giá bán lẻ từng quả
          </p>
        </div>

        <Button
          variant="primary"
          onClick={handleOpenCreate}
          icon={<Plus className="w-4 h-4" />}
        >
          Nhập loại cầu mới
        </Button>
      </div>

      {/* Search Input */}
      <div className="flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            placeholder="Tìm loại cầu..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-all"
          />
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-60 bg-slate-900/40 rounded-2xl border border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="p-8 text-center bg-rose-950/20 border border-rose-900/40 rounded-2xl">
          <ShieldAlert className="w-10 h-10 text-rose-400 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-rose-300">
            Không thể tải danh sách cầu
          </h3>
          <p className="text-xs text-rose-400/80 mt-1 max-w-sm mx-auto">
            {(error as Error)?.message || "Vui lòng kiểm tra backend server"}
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
      ) : filteredShuttles.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/30 border border-slate-800 rounded-2xl">
          <div className="w-12 h-12 rounded-full bg-slate-800/80 flex items-center justify-center mx-auto mb-3 text-slate-400">
            🏸
          </div>
          <h4 className="text-slate-200 font-semibold text-sm">
            Chưa có loại cầu nào trong kho
          </h4>
          <p className="text-slate-400 text-xs mt-1">
            Bấm nút 'Nhập loại cầu mới' để thêm số lượng và quản lý giá vốn.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredShuttles.map((shuttle) => (
            <div
              key={shuttle.id}
              className="group relative bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-slate-700/80 p-5 rounded-2xl transition-all duration-200 hover:shadow-xl hover:shadow-sky-950/20 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <span className="text-[11px] font-semibold text-sky-400 uppercase tracking-wider">
                      Cầu #{shuttle.id}
                    </span>
                    <h3 className="text-lg font-bold text-slate-100 group-hover:text-sky-300 transition-colors">
                      {shuttle.shuttleName}
                    </h3>
                  </div>
                  <Badge
                    variant={shuttle.status === "IN_USE" ? "success" : "danger"}
                  >
                    {shuttle.status === "IN_USE" ? "Đang bán" : "Ngừng bán"}
                  </Badge>
                </div>

                {/* Stock & Tube Info */}
                <div className="grid grid-cols-2 gap-2 my-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                    <span className="text-slate-400 block text-[11px]">Tồn kho:</span>
                    <span className="text-base font-bold text-slate-100 flex items-center gap-1 mt-0.5">
                      {shuttle.remainingQuantity} <span className="text-xs font-normal text-slate-400">quả</span>
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                    <span className="text-slate-400 block text-[11px]">Đã nhập:</span>
                    <span className="text-base font-bold text-slate-100 flex items-center gap-1 mt-0.5">
                      {shuttle.tubeImportQuantity} <span className="text-xs font-normal text-slate-400">ống</span>
                    </span>
                  </div>
                </div>

                {/* Pricing & Profit Grid */}
                <div className="space-y-1.5 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">Giá nhập 1 ống:</span>
                    <span className="font-semibold">{formatVND(shuttle.tubeImportPrice)}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">Giá vốn 1 quả (Cost):</span>
                    <span className="font-semibold text-slate-200">{formatVND(shuttle.pieceCostPrice)}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">Giá bán lẻ 1 quả:</span>
                    <span className="font-semibold text-emerald-400">
                      {shuttle.pieceSellPrice ? formatVND(shuttle.pieceSellPrice) : "Chưa đặt"}
                    </span>
                  </div>
                  {shuttle.pieceProfit !== null && (
                    <div className="pt-2 mt-1 border-t border-slate-800/80 flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                        Lợi nhuận/quả:
                      </span>
                      <span className={`font-bold ${shuttle.pieceProfit >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {shuttle.pieceProfit >= 0 ? `+${formatVND(shuttle.pieceProfit)}` : formatVND(shuttle.pieceProfit)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 mt-3 border-t border-slate-800/80">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleOpenEdit(shuttle)}
                  icon={<Edit2 className="w-3.5 h-3.5" />}
                >
                  Sửa
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShuttleToDelete(shuttle)}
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
      <ShuttleFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        shuttleToEdit={shuttleToEdit}
      />

      {/* Modal confirm delete */}
      <ConfirmDeleteModal
        isOpen={!!shuttleToDelete}
        onClose={() => setShuttleToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Xác nhận xóa loại cầu"
        itemName={shuttleToDelete?.shuttleName || ""}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
