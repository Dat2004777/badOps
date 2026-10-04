import { apiClient } from './apiClient';
import { Court } from '@/types';

export const courtApi = {
  getAll: async (params?: { page?: number; limit?: number }): Promise<Court[]> => {
    const res = await apiClient.get<any>('/courts', { params });
    const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
    return list;
  },

  getPaginated: async (
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: Court[]; pagination: any }> => {
    const res = await apiClient.get<any>('/courts', { params: { page, limit } });
    if (res.data && Array.isArray(res.data.data)) {
      return res.data;
    }
    const list = Array.isArray(res.data) ? res.data : [];
    return {
      data: list,
      pagination: {
        page,
        limit,
        total: list.length,
        totalPages: Math.ceil(list.length / limit) || 1,
      },
    };
  },

  getById: async (id: number): Promise<Court> => {
    const res = await apiClient.get<Court>(`/courts/${id}`);
    return res.data;
  },

  create: async (courtName: string, pricePerHour: number): Promise<Court> => {
    const res = await apiClient.post<Court>('/courts', { courtName, pricePerHour });
    return res.data;
  },

  update: async (
    id: number,
    courtName: string,
    pricePerHour: number,
    status: 'IN_USE' | 'STOPPED' = 'IN_USE'
  ): Promise<Court> => {
    const res = await apiClient.put<Court>(`/courts/${id}`, {
      courtName,
      pricePerHour,
      status,
    });
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/courts/${id}`);
  },
};
