import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "../lib/api";
import type { CreateShuttleDto, ShuttleResponseDto, UpdateShuttleDto } from "../types/shuttle";

export const SHUTTLE_KEYS = {
  all: ["shuttles"] as const,
  detail: (id: number) => ["shuttles", id] as const,
};

export function useShuttles() {
  return useQuery({
    queryKey: SHUTTLE_KEYS.all,
    queryFn: () => api.get<ShuttleResponseDto[]>("/api/shuttles"),
  });
}

export function useShuttle(id: number | null) {
  return useQuery({
    queryKey: SHUTTLE_KEYS.detail(id!),
    queryFn: () => api.get<ShuttleResponseDto>(`/api/shuttles/${id}`),
    enabled: !!id,
  });
}

export function useCreateShuttle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateShuttleDto) => api.post<ShuttleResponseDto>("/api/shuttles", data),
    onSuccess: (newShuttle) => {
      queryClient.invalidateQueries({ queryKey: SHUTTLE_KEYS.all });
      toast.success(`Đã thêm cầu "${newShuttle.shuttleName}" (12 quả/ống, giá vốn: ${newShuttle.pieceCostPrice.toLocaleString('vi-VN')}đ/quả)`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Thêm cầu thất bại");
    },
  });
}

export function useUpdateShuttle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateShuttleDto }) =>
      api.put<ShuttleResponseDto>(`/api/shuttles/${id}`, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: SHUTTLE_KEYS.all });
      queryClient.invalidateQueries({ queryKey: SHUTTLE_KEYS.detail(updated.id) });
      toast.success(`Cập nhật cầu "${updated.shuttleName}" thành công!`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Cập nhật cầu thất bại");
    },
  });
}

export function useDeleteShuttle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.delete<{ message: string; data: ShuttleResponseDto }>(`/api/shuttles/${id}`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: SHUTTLE_KEYS.all });
      toast.success(res?.message || "Đã xóa cầu thành công!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Xóa cầu thất bại");
    },
  });
}
