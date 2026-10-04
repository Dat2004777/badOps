import { apiClient } from './apiClient';
import { Member } from '@/types';

export const memberApi = {
  getAll: async (params?: { page?: number; limit?: number }): Promise<Member[]> => {
    const res = await apiClient.get<any>('/members', { params });
    const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
    return list;
  },

  getPaginated: async (
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: Member[]; pagination: any }> => {
    const res = await apiClient.get<any>('/members', { params: { page, limit } });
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
