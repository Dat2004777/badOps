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
  getAll: async (): Promise<ShuttleReceipt[]> => {
    const res = await apiClient.get<ShuttleReceipt[]>('/shuttle-receipts');
    return res.data;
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
