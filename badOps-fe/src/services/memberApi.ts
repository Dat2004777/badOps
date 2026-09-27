import { apiClient } from './apiClient';
import { Member } from '@/types';

export const memberApi = {
  getAll: async (): Promise<Member[]> => {
    const res = await apiClient.get<Member[]>('/members');
    return res.data;
  },

  getById: async (id: number): Promise<Member> => {
    const res = await apiClient.get<Member>(`/members/${id}`);
    return res.data;
  },

  create: async (fullName: string): Promise<Member> => {
    const res = await apiClient.post<Member>('/members', { fullName });
    return res.data;
  },

  update: async (id: number, fullName: string): Promise<Member> => {
    const res = await apiClient.put<Member>(`/members/${id}`, { fullName });
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/members/${id}`);
  },
};
