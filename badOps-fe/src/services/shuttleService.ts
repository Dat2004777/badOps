import apiClient from "@/lib/axios";
import { Shuttle, CreateShuttleDto, UpdateShuttleDto } from "@/types/shuttle";

export const shuttleService = {
  getAll: async (): Promise<Shuttle[]> => {
    const res = await apiClient.get<Shuttle[]>("/shuttles");
    return res.data;
  },

  getById: async (id: number): Promise<Shuttle> => {
    const res = await apiClient.get<Shuttle>(`/shuttles/${id}`);
    return res.data;
  },

  create: async (data: CreateShuttleDto): Promise<Shuttle> => {
    const res = await apiClient.post<Shuttle>("/shuttles", data);
    return res.data;
  },

  update: async (id: number, data: UpdateShuttleDto): Promise<Shuttle> => {
    const res = await apiClient.put<Shuttle>(`/shuttles/${id}`, data);
    return res.data;
  },

  delete: async (id: number): Promise<{ message: string }> => {
    const res = await apiClient.delete<{ message: string }>(`/shuttles/${id}`);
    return res.data;
  },
};

export default shuttleService;
