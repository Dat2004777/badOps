import apiClient from "@/lib/axios";
import { Court, CreateCourtDto, UpdateCourtDto } from "@/types/court";

export const courtService = {
  getAll: async (): Promise<Court[]> => {
    const res = await apiClient.get<Court[]>("/courts");
    return res.data;
  },

  getById: async (id: number): Promise<Court> => {
    const res = await apiClient.get<Court>(`/courts/${id}`);
    return res.data;
  },

  create: async (data: CreateCourtDto): Promise<Court> => {
    const res = await apiClient.post<Court>("/courts", data);
    return res.data;
  },

  update: async (id: number, data: UpdateCourtDto): Promise<Court> => {
    const res = await apiClient.put<Court>(`/courts/${id}`, data);
    return res.data;
  },

  delete: async (id: number): Promise<{ message: string }> => {
    const res = await apiClient.delete<{ message: string }>(`/courts/${id}`);
    return res.data;
  },
};

export default courtService;
