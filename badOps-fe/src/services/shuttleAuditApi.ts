import { apiClient } from './apiClient';
import { ShuttleAudit } from '@/types';

export interface CreateShuttleAuditPayload {
  shuttleId: number;
  adjustmentType: 'INCREASE' | 'DECREASE';
  quantityChanged: number;
}

export const shuttleAuditApi = {
  getAll: async (params?: { page?: number; limit?: number }): Promise<ShuttleAudit[]> => {
    const res = await apiClient.get<any>('/shuttle-audits', { params });
    const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
    return list;
  },

  getPaginated: async (
    page: number = 1,
    limit: number = 5
  ): Promise<{ data: ShuttleAudit[]; pagination: any }> => {
    const res = await apiClient.get<any>('/shuttle-audits', { params: { page, limit } });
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

  create: async (data: CreateShuttleAuditPayload): Promise<ShuttleAudit> => {
    const res = await apiClient.post<ShuttleAudit>('/shuttle-audits', data);
    return res.data;
  },
};
