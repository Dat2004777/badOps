import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "../lib/api";
import type { CreateMemberDto, MemberResponseDto, UpdateMemberDto } from "../types/member";

export const MEMBER_KEYS = {
  all: ["members"] as const,
  detail: (id: number) => ["members", id] as const,
};

export function useMembers() {
  return useQuery({
    queryKey: MEMBER_KEYS.all,
    queryFn: () => api.get<MemberResponseDto[]>("/api/members"),
  });
}

export function useMember(id: number | null) {
  return useQuery({
    queryKey: MEMBER_KEYS.detail(id!),
    queryFn: () => api.get<MemberResponseDto>(`/api/members/${id}`),
    enabled: !!id,
  });
}

export function useCreateMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateMemberDto) => api.post<MemberResponseDto>("/api/members", data),
    onSuccess: (newMember) => {
      queryClient.invalidateQueries({ queryKey: MEMBER_KEYS.all });
      toast.success(`Đã thêm thành viên "${newMember.fullName}" thành công!`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Thêm thành viên thất bại");
    },
  });
}

export function useUpdateMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateMemberDto }) =>
      api.put<MemberResponseDto>(`/api/members/${id}`, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: MEMBER_KEYS.all });
      queryClient.invalidateQueries({ queryKey: MEMBER_KEYS.detail(updated.id) });
      toast.success(`Cập nhật thành viên "${updated.fullName}" thành công!`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Cập nhật thành viên thất bại");
    },
  });
}

export function useDeleteMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.delete<{ message: string; data: MemberResponseDto }>(`/api/members/${id}`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: MEMBER_KEYS.all });
      toast.success(res?.message || "Đã xóa thành viên thành công!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Xóa thành viên thất bại");
    },
  });
}
