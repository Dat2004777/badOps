import { apiClient } from './apiClient';
import { ShuttleReceipt } from '@/types';

export interface CreateShuttleReceiptPayload {
  shuttleId: number;
  tubeQuantity: number;
  totalAmount: number;
  importDate: string;
}

export interface UpdateShuttleReceiptPayload {
  tubeQuantity: number;
  totalAmount: number;
  importDate: string;
}

export const shuttleReceiptApi = {
  getAll: async (params?: { page?: number; limit?: number }): Promise<ShuttleReceipt[]> => {
    const res = await apiClient.get<any>('/shuttle-receipts', { params });
    const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
    return list;
  },

  getPaginated: async (
    page: number = 1,
    limit: number = 5
  ): Promise<{ data: ShuttleReceipt[]; pagination: any }> => {
    const res = await apiClient.get<any>('/shuttle-receipts', { params: { page, limit } });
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

  getById: async (id: number): Promise<ShuttleReceipt> => {
    const res = await apiClient.get<ShuttleReceipt>(`/shuttle-receipts/${id}`);
    return res.data;
  },

  create: async (data: CreateShuttleReceiptPayload): Promise<ShuttleReceipt> => {
    const res = await apiClient.post<ShuttleReceipt>('/shuttle-receipts', data);
    return res.data;
  },

  update: async (
    id: number,
    data: UpdateShuttleReceiptPayload
  ): Promise<ShuttleReceipt> => {
    const res = await apiClient.put<ShuttleReceipt>(`/shuttle-receipts/${id}`, data);
    return res.data;
  },
};
