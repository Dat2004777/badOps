import { apiClient } from './apiClient';
import { Shuttle } from '@/types';

export const shuttleApi = {
  getAll: async (): Promise<Shuttle[]> => {
    const res = await apiClient.get<Shuttle[]>('/shuttles');
    return res.data;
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
