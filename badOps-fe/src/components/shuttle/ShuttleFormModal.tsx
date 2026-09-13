import React, { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calculator } from "lucide-react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import type { CreateShuttleDto, ShuttleResponseDto, UpdateShuttleDto } from "../../types/shuttle";
import {
  CreateShuttleSchema,
  UpdateShuttleSchema,
} from "../../schemas/shuttle.schema";
import { useCreateShuttle, useUpdateShuttle } from "../../hooks/useShuttles";
import { formatVND } from "../../lib/utils";

interface ShuttleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  shuttleToEdit?: ShuttleResponseDto | null;
}

export const ShuttleFormModal: React.FC<ShuttleFormModalProps> = ({
  isOpen,
  onClose,
  shuttleToEdit,
}) => {
  const isEditing = !!shuttleToEdit;
  const createMutation = useCreateShuttle();
  const updateMutation = useUpdateShuttle();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(isEditing ? UpdateShuttleSchema : CreateShuttleSchema),
    defaultValues: {
      shuttleName: "",
      tubeImportQuantity: 10,
      tubeImportPrice: 240000,
      remainingQuantity: 120,
      pieceSellPrice: 23000,
      status: "IN_USE",
    },
  });

  const tubeImportQuantity = useWatch({ control, name: "tubeImportQuantity" }) || 0;
  const tubeImportPrice = useWatch({ control, name: "tubeImportPrice" }) || 0;
  const pieceSellPrice = useWatch({ control, name: "pieceSellPrice" });

  const calculatedCostPerPiece = Math.round(Number(tubeImportPrice) / 12);
  const calculatedTotalPieces = Number(tubeImportQuantity) * 12;
  const calculatedProfitPerPiece =
    pieceSellPrice !== "" && pieceSellPrice !== null && pieceSellPrice !== undefined
      ? Number(pieceSellPrice) - calculatedCostPerPiece
      : null;

  useEffect(() => {
    if (shuttleToEdit) {
      reset({
        shuttleName: shuttleToEdit.shuttleName,
        remainingQuantity: shuttleToEdit.remainingQuantity,
        tubeImportQuantity: shuttleToEdit.tubeImportQuantity,
        tubeImportPrice: shuttleToEdit.tubeImportPrice,
        pieceSellPrice: shuttleToEdit.pieceSellPrice ?? "",
        status: shuttleToEdit.status,
      });
    } else {
      reset({
        shuttleName: "",
        tubeImportQuantity: 10,
        tubeImportPrice: 240000,
        remainingQuantity: 120,
        pieceSellPrice: 23000,
        status: "IN_USE",
      });
    }
  }, [shuttleToEdit, reset, isOpen]);

  const onSubmit = async (values: any) => {
    if (isEditing && shuttleToEdit) {
      await updateMutation.mutateAsync({
        id: shuttleToEdit.id,
        data: values as UpdateShuttleDto,
      });
    } else {
      await createMutation.mutateAsync(values as CreateShuttleDto);
    }
    onClose();
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Cập nhật cầu: ${shuttleToEdit?.shuttleName}` : "Nhập loại cầu mới"}
      description="Điền thông tin nhập ống cầu. Hệ thống tự động tính giá vốn và số lượng quả (12 quả/ống)."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            Tên loại cầu *
          </label>
          <input
            {...register("shuttleName")}
            type="text"
            placeholder="Ví dụ: Hải Yến Đỏ S77, Victor Master No.3..."
            className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-sm transition-all"
          />
          {errors.shuttleName && (
            <p className="text-xs text-rose-400 mt-1">
              {errors.shuttleName.message as string}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Số lượng ống nhập *
            </label>
            <input
              {...register("tubeImportQuantity")}
              type="number"
              min="0"
              placeholder="10"
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500 text-sm transition-all"
            />
            {errors.tubeImportQuantity && (
              <p className="text-xs text-rose-400 mt-1">
                {errors.tubeImportQuantity.message as string}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Giá nhập 1 ống (VND) *
            </label>
            <input
              {...register("tubeImportPrice")}
              type="number"
              step="1000"
              min="0"
              placeholder="240000"
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500 text-sm transition-all"
            />
            {errors.tubeImportPrice && (
              <p className="text-xs text-rose-400 mt-1">
                {errors.tubeImportPrice.message as string}
              </p>
            )}
          </div>
        </div>

        {isEditing && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Số quả còn lại trong kho *
              </label>
              <input
                {...register("remainingQuantity")}
                type="number"
                min="0"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500 text-sm transition-all"
              />
              {errors.remainingQuantity && (
                <p className="text-xs text-rose-400 mt-1">
                  {errors.remainingQuantity.message as string}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Giá bán lẻ 1 quả (VND)
              </label>
              <input
                {...register("pieceSellPrice")}
                type="number"
                step="1000"
                placeholder="Để trống nếu chưa bán lẻ"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500 text-sm transition-all"
              />
              {errors.pieceSellPrice && (
                <p className="text-xs text-rose-400 mt-1">
                  {errors.pieceSellPrice.message as string}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Trạng thái *
              </label>
              <select
                {...register("status")}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500 text-sm transition-all cursor-pointer"
              >
                <option value="IN_USE">Đang sử dụng (IN_USE)</option>
                <option value="STOPPED">Ngừng sử dụng (STOPPED)</option>
              </select>
            </div>
          </div>
        )}

        {/* Live Computation Preview Box */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <Calculator className="w-4 h-4 text-emerald-400" />
            Bảng tính tự động (Domain Logic):
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-xs">
            <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Quy chuẩn:</span>
              <span className="font-semibold text-slate-200">12 quả / ống</span>
            </div>
            <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Giá vốn 1 quả (Cost):</span>
              <span className="font-bold text-emerald-400">{formatVND(calculatedCostPerPiece)}</span>
            </div>
            {!isEditing ? (
              <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 col-span-2 sm:col-span-1">
                <span className="text-slate-400 block text-[11px]">Tổng quả nhập kho:</span>
                <span className="font-bold text-sky-400">{calculatedTotalPieces} quả</span>
              </div>
            ) : (
              <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 col-span-2 sm:col-span-1">
                <span className="text-slate-400 block text-[11px]">Lãi 1 quả (Profit):</span>
                <span className={`font-bold ${
                  calculatedProfitPerPiece !== null && calculatedProfitPerPiece >= 0 
                    ? 'text-emerald-400' 
                    : 'text-rose-400'
                }`}>
                  {calculatedProfitPerPiece !== null ? formatVND(calculatedProfitPerPiece) : "Chưa đặt giá bán"}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-800">
          <Button type="button" variant="ghost" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {isEditing ? "Lưu thay đổi" : "Tạo loại cầu"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
