import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import type { CreateMemberDto, MemberResponseDto, UpdateMemberDto } from "../../types/member";
import {
  CreateMemberSchema,
  UpdateMemberSchema,
} from "../../schemas/member.schema";
import { useCreateMember, useUpdateMember } from "../../hooks/useMembers";

interface MemberFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberToEdit?: MemberResponseDto | null;
}

export const MemberFormModal: React.FC<MemberFormModalProps> = ({
  isOpen,
  onClose,
  memberToEdit,
}) => {
  const isEditing = !!memberToEdit;
  const createMutation = useCreateMember();
  const updateMutation = useUpdateMember();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(isEditing ? UpdateMemberSchema : CreateMemberSchema),
    defaultValues: {
      fullName: "",
    },
  });

  useEffect(() => {
    if (memberToEdit) {
      reset({
        fullName: memberToEdit.fullName,
      });
    } else {
      reset({
        fullName: "",
      });
    }
  }, [memberToEdit, reset, isOpen]);

  const onSubmit = async (values: any) => {
    if (isEditing && memberToEdit) {
      await updateMutation.mutateAsync({
        id: memberToEdit.id,
        data: values as UpdateMemberDto,
      });
    } else {
      await createMutation.mutateAsync(values as CreateMemberDto);
    }
    onClose();
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Sửa tên thành viên: ${memberToEdit?.fullName}` : "Thêm thành viên mới"}
      description="Điền họ tên người chơi vào danh sách thành viên của nhóm cầu."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            Họ và tên thành viên *
          </label>
          <input
            {...register("fullName")}
            type="text"
            placeholder="Ví dụ: Nguyễn Văn A, Trần Thị B..."
            className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-sm transition-all"
          />
          {errors.fullName && (
            <p className="text-xs text-rose-400 mt-1">
              {errors.fullName.message as string}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-800">
          <Button type="button" variant="ghost" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {isEditing ? "Lưu thay đổi" : "Tạo thành viên"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
