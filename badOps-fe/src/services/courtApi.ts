import { apiClient } from './apiClient';
import { Court } from '@/types';

export const courtApi = {
  getAll: async (): Promise<Court[]> => {
    const res = await apiClient.get<Court[]>('/courts');
    return res.data;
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
