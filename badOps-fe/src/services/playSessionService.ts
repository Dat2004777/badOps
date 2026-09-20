import apiClient from "@/lib/axios";
import {
  PlaySession,
  CreatePlaySessionPayload,
  UpdatePlaySessionPayload,
} from "@/types/playSession";

export const playSessionService = {
  /**
   * Lấy danh sách tất cả các buổi chơi (sắp xếp mới nhất)
   */
  getAll: async (): Promise<PlaySession[]> => {
    const response = await apiClient.get<PlaySession[]>("/play-sessions");
    return response.data;
  },

  /**
   * Lấy chi tiết một buổi chơi theo id
   */
  getById: async (id: number): Promise<PlaySession> => {
    const response = await apiClient.get<PlaySession>(`/play-sessions/${id}`);
    return response.data;
  },

  /**
   * Tạo một buổi chơi mới
   */
  create: async (payload: CreatePlaySessionPayload): Promise<PlaySession> => {
    const response = await apiClient.post<PlaySession>("/play-sessions", payload);
    return response.data;
  },

  /**
   * Cập nhật buổi chơi (bao gồm chốt sổ sang COMPLETED hoặc sửa thông tin)
   */
  update: async (
    id: number,
    payload: UpdatePlaySessionPayload
  ): Promise<PlaySession> => {
    const response = await apiClient.put<PlaySession>(
      `/play-sessions/${id}`,
      payload
    );
    return response.data;
  },

  /**
   * Hủy buổi chơi (PATCH /play-sessions/:id)
   */
  cancel: async (id: number): Promise<PlaySession> => {
    const response = await apiClient.patch<PlaySession>(
      `/play-sessions/${id}`
    );
    return response.data;
  },
};

export default playSessionService;
