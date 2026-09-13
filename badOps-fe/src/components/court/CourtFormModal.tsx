import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import type { CourtResponseDto, CreateCourtDto, UpdateCourtDto } from "../../types/court";
import {
  CreateCourtSchema,
  UpdateCourtSchema,
} from "../../schemas/court.schema";
import { useCreateCourt, useUpdateCourt } from "../../hooks/useCourts";

interface CourtFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  courtToEdit?: CourtResponseDto | null;
}

export const CourtFormModal: React.FC<CourtFormModalProps> = ({
  isOpen,
  onClose,
  courtToEdit,
}) => {
  const isEditing = !!courtToEdit;
  const createMutation = useCreateCourt();
  const updateMutation = useUpdateCourt();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(isEditing ? UpdateCourtSchema : CreateCourtSchema),
    defaultValues: {
      courtName: "",
      pricePerHour: 80000,
      status: "IN_USE",
    },
  });

  useEffect(() => {
    if (courtToEdit) {
      reset({
        courtName: courtToEdit.courtName,
        pricePerHour: courtToEdit.pricePerHour,
        status: courtToEdit.status,
      });
    } else {
      reset({
        courtName: "",
        pricePerHour: 80000,
        status: "IN_USE",
      });
    }
  }, [courtToEdit, reset, isOpen]);

  const onSubmit = async (values: any) => {
    if (isEditing && courtToEdit) {
      await updateMutation.mutateAsync({
        id: courtToEdit.id,
        data: values as UpdateCourtDto,
      });
    } else {
      await createMutation.mutateAsync(values as CreateCourtDto);
    }
    onClose();
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Chỉnh sửa: ${courtToEdit?.courtName}` : "Thêm sân cầu mới"}
      description="Điền thông tin sân cầu để thêm vào hệ thống quản lý."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            Tên sân cầu *
          </label>
          <input
            {...register("courtName")}
            type="text"
            placeholder="Ví dụ: Sân 1, Sân VIP..."
            className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm transition-all"
          />
          {errors.courtName && (
            <p className="text-xs text-rose-400 mt-1">
              {errors.courtName.message as string}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            Giá thuê mỗi giờ (VND) *
          </label>
          <input
            {...register("pricePerHour")}
            type="number"
            step="1000"
            placeholder="Ví dụ: 80000"
            className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm transition-all"
          />
          {errors.pricePerHour && (
            <p className="text-xs text-rose-400 mt-1">
              {errors.pricePerHour.message as string}
            </p>
          )}
        </div>

        {isEditing && (
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Trạng thái sân *
            </label>
            <select
              {...register("status")}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm transition-all cursor-pointer"
            >
              <option value="IN_USE">Đang hoạt động (IN_USE)</option>
              <option value="STOPPED">Tạm dừng (STOPPED)</option>
            </select>
            {errors.status && (
              <p className="text-xs text-rose-400 mt-1">
                {errors.status.message as string}
              </p>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-800">
          <Button type="button" variant="ghost" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {isEditing ? "Lưu thay đổi" : "Tạo sân"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
