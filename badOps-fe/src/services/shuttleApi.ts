import { apiClient } from './apiClient';
import { Shuttle } from '@/types';

export const shuttleApi = {
  getAll: async (params?: { page?: number; limit?: number }): Promise<Shuttle[]> => {
    const res = await apiClient.get<any>('/shuttles', { params });
    const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
    return list;
  },

  getPaginated: async (
    page: number = 1,
    limit: number = 5
  ): Promise<{ data: Shuttle[]; pagination: any }> => {
    const res = await apiClient.get<any>('/shuttles', { params: { page, limit } });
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

  getById: async (id: number): Promise<Shuttle> => {
    const res = await apiClient.get<Shuttle>(`/shuttles/${id}`);
    return res.data;
  },

  create: async (shuttleName: string, pieceSellPrice: number): Promise<Shuttle> => {
    const res = await apiClient.post<Shuttle>('/shuttles', {
      shuttleName,
      pieceSellPrice,
    });
    return res.data;
  },

  update: async (
    id: number,
    shuttleName: string,
    pieceSellPrice: number,
    status: string = 'IN_USE'
  ): Promise<Shuttle> => {
    const res = await apiClient.put<Shuttle>(`/shuttles/${id}`, {
      shuttleName,
      pieceSellPrice,
      status,
    });
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/shuttles/${id}`);
  },
};
