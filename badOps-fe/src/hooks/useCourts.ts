import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "../lib/api";
import type { CourtResponseDto, CreateCourtDto, UpdateCourtDto } from "../types/court";

export const COURT_KEYS = {
  all: ["courts"] as const,
  detail: (id: number) => ["courts", id] as const,
};

export function useCourts() {
  return useQuery({
    queryKey: COURT_KEYS.all,
    queryFn: () => api.get<CourtResponseDto[]>("/api/courts"),
  });
}

export function useCourt(id: number | null) {
  return useQuery({
    queryKey: COURT_KEYS.detail(id!),
    queryFn: () => api.get<CourtResponseDto>(`/api/courts/${id}`),
    enabled: !!id,
  });
}

export function useCreateCourt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCourtDto) => api.post<CourtResponseDto>("/api/courts", data),
    onSuccess: (newCourt) => {
      queryClient.invalidateQueries({ queryKey: COURT_KEYS.all });
      toast.success(`Đã thêm sân "${newCourt.courtName}" thành công!`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Thêm sân thất bại");
    },
  });
}

export function useUpdateCourt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateCourtDto }) =>
      api.put<CourtResponseDto>(`/api/courts/${id}`, data),
    onSuccess: (updatedCourt) => {
      queryClient.invalidateQueries({ queryKey: COURT_KEYS.all });
      queryClient.invalidateQueries({ queryKey: COURT_KEYS.detail(updatedCourt.id) });
      toast.success(`Cập nhật sân "${updatedCourt.courtName}" thành công!`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Cập nhật sân thất bại");
    },
  });
}

export function useDeleteCourt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.delete<{ message: string; data: CourtResponseDto }>(`/api/courts/${id}`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: COURT_KEYS.all });
      toast.success(res?.message || "Đã xóa sân thành công!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Xóa sân thất bại");
    },
  });
}
