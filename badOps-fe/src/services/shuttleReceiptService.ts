import apiClient from "@/lib/axios";
import {
  ShuttleReceipt,
  CreateShuttleReceiptDto,
  UpdateShuttleReceiptDto,
} from "@/types/shuttleReceipt";

export const shuttleReceiptService = {
  getAll: async (): Promise<ShuttleReceipt[]> => {
    const res = await apiClient.get<ShuttleReceipt[]>("/shuttle-receipts");
    return res.data;
  },

  getById: async (id: number): Promise<ShuttleReceipt> => {
    const res = await apiClient.get<ShuttleReceipt>(`/shuttle-receipts/${id}`);
    return res.data;
  },

  create: async (data: CreateShuttleReceiptDto): Promise<ShuttleReceipt> => {
    const res = await apiClient.post<ShuttleReceipt>("/shuttle-receipts", data);
    return res.data;
  },

  update: async (
    id: number,
    data: UpdateShuttleReceiptDto
  ): Promise<ShuttleReceipt> => {
    const res = await apiClient.put<ShuttleReceipt>(
      `/shuttle-receipts/${id}`,
      data
    );
    return res.data;
  },
};

export default shuttleReceiptService;
